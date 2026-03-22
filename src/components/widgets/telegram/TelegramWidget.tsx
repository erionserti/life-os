'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useTelegramStore, type TelegramMessage } from '@/stores/useTelegramStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

function SetupScreen({ onSave }: { onSave: (token: string, chatId: string) => void }) {
  const [token, setToken] = useState('');
  const [chatId, setChatId] = useState('');

  return (
    <div className="flex h-full flex-col gap-4 p-1">
      <div className="flex items-center gap-2">
        <span className="text-2xl">✈️</span>
        <div>
          <p className="text-sm font-medium text-text-primary">Connect Telegram</p>
          <p className="text-xs text-text-muted">Enter your bot token and chat ID</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs text-text-muted">Bot Token</label>
          <Input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="123456:ABC-DEF..."
            className="text-xs"
          />
          <p className="mt-1 text-[10px] text-text-muted">
            Get from <span className="text-accent">@BotFather</span> on Telegram
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-muted">Chat ID</label>
          <Input
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            placeholder="-100123456789 or @channel"
            className="text-xs"
          />
          <p className="mt-1 text-[10px] text-text-muted">
            Your chat/channel ID or username
          </p>
        </div>
        <Button
          size="sm"
          disabled={!token.trim() || !chatId.trim()}
          onClick={() => onSave(token.trim(), chatId.trim())}
        >
          Connect
        </Button>
      </div>
    </div>
  );
}

function MessageBubble({ msg }: { msg: TelegramMessage }) {
  const isOut = msg.isOutgoing;
  const time = new Date(msg.date * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div className={`flex flex-col ${isOut ? 'items-end' : 'items-start'}`}>
      {!isOut && (
        <span className="mb-0.5 text-[10px] font-medium text-accent">{msg.from}</span>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-3 py-1.5 text-xs ${
          isOut
            ? 'rounded-br-sm bg-accent text-white'
            : 'rounded-bl-sm bg-surface-hover text-text-primary'
        }`}
      >
        {msg.text || <span className="italic text-text-muted">[no text]</span>}
      </div>
      <span className="mt-0.5 text-[10px] text-text-muted">{time}</span>
    </div>
  );
}

export default function TelegramWidget() {
  const { botToken, chatId, messages, lastUpdateId, setBotToken, setChatId, appendMessages, setLastUpdateId } =
    useTelegramStore();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!botToken || !chatId) return;
    try {
      const res = await fetch(
        `/api/telegram/messages?token=${encodeURIComponent(botToken)}&chatId=${encodeURIComponent(chatId)}&offset=${lastUpdateId}`
      );
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        return;
      }
      if (data.messages?.length > 0) {
        appendMessages(data.messages);
        setLastUpdateId(data.lastUpdateId);
      }
      setError(null);
    } catch {
      setError('Failed to fetch messages');
    }
  }, [botToken, chatId, lastUpdateId, appendMessages, setLastUpdateId]);

  // Initial load + polling every 5 seconds
  useEffect(() => {
    if (!botToken || !chatId) return;
    setLoading(true);
    fetchMessages().finally(() => setLoading(false));
    intervalRef.current = setInterval(fetchMessages, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [botToken, chatId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setInput('');
    try {
      const res = await fetch('/api/telegram/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: botToken, chatId, text }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setInput(text);
      } else {
        appendMessages([{ ...data, isOutgoing: true }]);
      }
    } catch {
      setError('Failed to send message');
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  const handleDisconnect = () => {
    setBotToken('');
    setChatId('');
    setError(null);
  };

  if (!botToken || !chatId) {
    return (
      <SetupScreen
        onSave={(token, id) => {
          setBotToken(token);
          setChatId(id);
        }}
      />
    );
  }

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">✈️</span>
          <span className="text-xs font-medium text-text-primary truncate max-w-[120px]">{chatId}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" title="Connected" />
        </div>
        <button
          onClick={handleDisconnect}
          className="text-[10px] text-text-muted hover:text-danger"
          title="Disconnect"
        >
          Disconnect
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
        {loading && messages.length === 0 && (
          <p className="text-xs text-text-muted text-center mt-4">Loading messages...</p>
        )}
        {!loading && messages.length === 0 && (
          <p className="text-xs text-text-muted text-center mt-4">No messages yet</p>
        )}
        {messages.map((msg) => (
          <MessageBubble key={`${msg.id}-${msg.messageId}`} msg={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Error */}
      {error && (
        <p className="text-[10px] text-danger bg-danger/10 rounded px-2 py-1 truncate" title={error}>
          {error}
        </p>
      )}

      {/* Input */}
      <div className="flex gap-1.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Message..."
          className="flex-1 rounded-lg bg-surface-hover px-3 py-1.5 text-xs text-text-primary outline-none placeholder:text-text-muted focus:ring-1 focus:ring-accent/50"
        />
        <Button size="sm" onClick={handleSend} disabled={!input.trim() || sending}>
          {sending ? '...' : 'Send'}
        </Button>
      </div>
    </div>
  );
}
