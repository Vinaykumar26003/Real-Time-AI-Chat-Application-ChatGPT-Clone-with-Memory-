
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, ChatState, User, Conversation, Message } from './types';

interface AppStore extends AuthState, ChatState {
  // Auth Actions
  setUser: (user: User | null, token: string | null) => void;
  logout: () => void;

  // Chat Actions
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (id: string | null) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchQuery: (query: string) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      // Auth State
      user: null,
      token: null,
      isAuthenticated: false,

      // Chat State
      conversations: [],
      currentConversationId: null,
      isLoading: false,
      error: null,
      searchQuery: '',

      // Auth Actions
      setUser: (user, token) => set({ user, token, isAuthenticated: !!user }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, conversations: [], currentConversationId: null }),

      // Chat Actions
      setConversations: (conversations) => set({ conversations }),
      setCurrentConversation: (id) => set({ currentConversationId: id }),
      addConversation: (conversation) => 
        set((state) => ({ conversations: [conversation, ...state.conversations] })),
      updateConversation: (id, updates) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          currentConversationId: state.currentConversationId === id ? null : state.currentConversationId,
        })),
      addMessage: (conversationId, message) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, message], updatedAt: Date.now() }
              : c
          ),
        })),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setSearchQuery: (query) => set({ searchQuery: query }),
    }),
    {
      name: 'gemini-chat-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token, 
        isAuthenticated: state.isAuthenticated,
        conversations: state.conversations,
        currentConversationId: state.currentConversationId
      }),
    }
  )
);
