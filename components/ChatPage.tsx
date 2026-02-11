
import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store';
import Sidebar from './Sidebar';
import ChatInput from './ChatInput';
import MessageList from './MessageList';
import { getGeminiResponseStream, generateTitleFromMessage } from '../geminiService';
import { Message, Conversation } from '../types';

interface ChatPageProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ isDarkMode, toggleTheme }) => {
  const { 
    conversations, 
    currentConversationId, 
    addConversation, 
    addMessage, 
    updateConversation,
    setCurrentConversation,
    isLoading,
    setLoading
  } = useAppStore();

  const currentChat = conversations.find(c => c.id === currentConversationId);
  const [streamingText, setStreamingText] = useState("");

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    let chatId = currentConversationId;
    let isNewChat = false;

    // Create new conversation if none exists
    if (!chatId) {
      isNewChat = true;
      chatId = Math.random().toString(36).substr(2, 9);
      const newChat: Conversation = {
        id: chatId,
        title: "New Chat",
        messages: [],
        updatedAt: Date.now()
      };
      addConversation(newChat);
      setCurrentConversation(chatId);
    }

    const userMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    addMessage(chatId, userMessage);
    setLoading(true);

    try {
      const messages = [...(currentChat?.messages || []), userMessage];
      let fullAssistantContent = "";

      await getGeminiResponseStream(messages, (chunk) => {
        fullAssistantContent += chunk;
        setStreamingText(fullAssistantContent);
      });

      const assistantMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: fullAssistantContent,
        timestamp: Date.now(),
      };

      addMessage(chatId, assistantMessage);
      setStreamingText("");

      // Auto-generate title for first message
      if (isNewChat || (currentChat && currentChat.title === "New Chat")) {
        const title = await generateTitleFromMessage(content);
        updateConversation(chatId, { title });
      }
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: "Sorry, I encountered an error. Please check your connection and try again.",
        timestamp: Date.now(),
      };
      addMessage(chatId, errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-zinc-950">
      <Sidebar />
      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2 overflow-hidden">
             <span className="font-semibold text-zinc-700 dark:text-zinc-200 truncate">
               {currentChat?.title || "New Chat"}
             </span>
          </div>
          <div className="flex items-center gap-3">
             <button 
                onClick={toggleTheme}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 dark:text-zinc-400 transition-colors"
                title="Toggle Theme"
             >
               {isDarkMode ? (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
               ) : (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
               )}
             </button>
             <div className="h-8 w-[1px] bg-zinc-200 dark:bg-zinc-800 mx-1"></div>
             <button 
                onClick={() => useAppStore.getState().logout()}
                className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
             >
               Logout
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative">
          <MessageList 
            messages={currentChat?.messages || []} 
            streamingText={streamingText}
            isLoading={isLoading} 
          />
        </div>

        <div className="p-4 md:p-6 max-w-4xl w-full mx-auto">
          <ChatInput onSend={handleSendMessage} disabled={isLoading} />
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
