
import React, { useRef, useEffect } from 'react';
import MessageItem from './MessageItem';
import { Message } from '../types';

interface MessageListProps {
  messages: Message[];
  streamingText: string;
  isLoading: boolean;
}

const MessageList: React.FC<MessageListProps> = ({ messages, streamingText, isLoading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  if (messages.length === 0 && !streamingText) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-6">
           <svg className="w-10 h-10 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
           </svg>
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">How can I help you today?</h2>
        <p className="text-zinc-500 dark:text-zinc-400 max-w-sm">
          Start a new conversation or select an existing chat to see your history.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-10 w-full max-w-2xl">
           {['Explain quantum computing', 'Write a short story about Mars', 'Help me debug some code', 'Tips for a healthy lifestyle'].map((hint) => (
             <div key={hint} className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-left hover:border-indigo-500 dark:hover:border-indigo-500 cursor-pointer transition-all">
               {hint}
             </div>
           ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-4 md:px-0 py-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))}
        {streamingText && (
          <MessageItem 
            message={{
              id: 'streaming',
              role: 'assistant',
              content: streamingText,
              timestamp: Date.now()
            }} 
            isStreaming
          />
        )}
        {isLoading && !streamingText && (
          <div className="flex gap-4 max-w-3xl mx-auto items-start p-4 animate-pulse">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20"></div>
            <div className="flex-1 space-y-2 mt-1">
               <div className="h-2 w-1/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
               <div className="h-2 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default MessageList;
