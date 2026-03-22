import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TelegramMessage {
  id: number;
  text: string;
  from: string;
  date: number;
  isOutgoing?: boolean;
}

interface TelegramState {
  botToken: string;
  chatId: string;
  messages: TelegramMessage[];
  lastUpdateId: number;
  setBotToken: (token: string) => void;
  setChatId: (id: string) => void;
  setMessages: (messages: TelegramMessage[]) => void;
  appendMessages: (messages: TelegramMessage[]) => void;
  setLastUpdateId: (id: number) => void;
  clearMessages: () => void;
}

export const useTelegramStore = create<TelegramState>()(
  persist(
    (set) => ({
      botToken: '',
      chatId: '',
      messages: [],
      lastUpdateId: 0,
      setBotToken: (token) => set({ botToken: token }),
      setChatId: (id) => set({ chatId: id }),
      setMessages: (messages) => set({ messages }),
      appendMessages: (newMsgs) =>
        set((s) => {
          const existingIds = new Set(s.messages.map((m) => m.id));
          const unique = newMsgs.filter((m) => !existingIds.has(m.id));
          return { messages: [...s.messages, ...unique].slice(-100) };
        }),
      setLastUpdateId: (id) => set({ lastUpdateId: id }),
      clearMessages: () => set({ messages: [], lastUpdateId: 0 }),
    }),
    {
      name: 'life-os-telegram',
      partialize: (state) => ({
        botToken: state.botToken,
        chatId: state.chatId,
        lastUpdateId: state.lastUpdateId,
      }),
    }
  )
);
