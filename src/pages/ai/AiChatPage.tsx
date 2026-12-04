import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  Copy,
  Menu,
  MoreVertical,
  Pencil,
  Search,
  Send,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { aiApi } from '../../services/endpoints';
import type { AiChatMessageDto } from '../../types/api';

const JOKES = [
  'Why did the smartwatch go to therapy? Because it had too many stress notifications and needed to unwind.',
  'My doctor told me to watch my drinking, so now I hydrate strictly in front of a mirror.',
  'Why did the dumbbell break up with the treadmill? It felt they were just running in circles.',
  'Why do runners make great storytellers? Because they always pace themselves.',
  'What does a sleep tracker call a five-minute nap? An unscheduled software reboot.',
];

export function AiChatPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<number | undefined>(undefined);
  const [messages, setMessages] = useState<AiChatMessageDto[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastJokeIdx, setLastJokeIdx] = useState<number>(-1);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const id = { user_id: user?.id, email: user?.email || '' };

  const sessionsQ = useQuery({
    queryKey: ['ai-sessions', user?.id],
    queryFn: () => aiApi.getSessions(id).then((r) => r.data.sessions),
    enabled: Boolean(user?.id),
  });

  const loadSessionMessages = async (sessionId?: number) => {
    if (!user?.id) return;
    const res = await aiApi.getMessages({ ...id, session_id: sessionId });
    if (res.data.success) {
      setActiveSessionId(res.data.session_id ?? sessionId);
      setMessages(res.data.messages || []);
    }
  };

  useEffect(() => {
    void loadSessionMessages(undefined);
  }, [user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = sessionsQ.data ?? [];
    if (!q) return list;
    return list.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.last_message || '').toLowerCase().includes(q)
    );
  }, [sessionsQ.data, searchQuery]);

  const handleNewChat = () => {
    setActiveSessionId(undefined);
    setMessages([]);
    setInputText('');
    setMenuOpen(false);
    setDrawerOpen(false);
  };

  const handleClearChat = async () => {
    setMenuOpen(false);
    if (user?.id) {
      await aiApi.clearChat({ ...id, session_id: activeSessionId });
    }
    setMessages([]);
    void qc.invalidateQueries({ queryKey: ['ai-sessions'] });
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending || !user?.id) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempUserMsg: AiChatMessageDto = {
      id: `local_${Date.now()}`,
      sessionId: activeSessionId,
      sender: 'USER',
      text: trimmed,
      timeText: nowTime,
    };

    const nextHistory = [...messages, tempUserMsg];
    setMessages(nextHistory);
    setInputText('');
    setSending(true);

    try {
      const historyPayload = nextHistory.slice(-10).map((m) => ({
        role: (m.sender === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.text,
      }));

      const res = await aiApi.sendMessage({
        user_id: user.id,
        email: user.email,
        session_id: activeSessionId,
        message_text: trimmed,
        message: trimmed,
        conversation_history: historyPayload,
      });

      const resolvedSid = res.data.session_id ?? activeSessionId;
      if (resolvedSid) setActiveSessionId(resolvedSid);

      const replyText = res.data.reply || res.data.ai_response?.text || "Sorry I can't assist with you";
      const aiMsg: AiChatMessageDto = {
        id: res.data.ai_response?.id || `ai_${Date.now()}`,
        sessionId: resolvedSid,
        sender: 'AI',
        text: replyText,
        timeText: res.data.ai_response?.timeText || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: res.data.ai_response?.modelUsed,
      };
      setMessages((prev) => [...prev, aiMsg]);
      void qc.invalidateQueries({ queryKey: ['ai-sessions'] });
    } catch {
      const lower = trimmed.toLowerCase();
      let fallbackText = "Sorry I can't assist with you";
      if (lower.includes('joke')) {
        let idx = Math.floor(Math.random() * JOKES.length);
        if (idx === lastJokeIdx) idx = (idx + 1) % JOKES.length;
        setLastJokeIdx(idx);
        fallbackText = JOKES[idx];
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `fallback_${Date.now()}`,
          sender: 'AI',
          text: fallbackText,
          timeText: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative flex flex-col h-[calc(100vh-8.5rem)] rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] overflow-hidden">
      {/* Top Bar: Left History Toggle + Title + Right Pill [New Chat | Menu] */}
      <div className="h-14 px-4 border-b border-[var(--vs-border)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="w-9 h-9 rounded-full border border-[var(--vs-border)] bg-[var(--vs-surface-alt)] flex items-center justify-center hover:bg-[var(--vs-mint)]"
            title="Chat History"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm font-bold leading-tight">VitalSync AI Assistant</h1>
            <p className="text-[11px] text-[var(--vs-text-muted)]">Telemetry-grounded health coach</p>
          </div>
        </div>

        <div className="relative flex items-center rounded-full border border-[var(--vs-border)] bg-[var(--vs-surface-alt)] px-1 py-0.5">
          <button
            type="button"
            onClick={handleNewChat}
            className="p-2 rounded-full hover:bg-[var(--vs-surface)]"
            title="New Chat"
          >
            <SquarePen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-full hover:bg-[var(--vs-surface)]"
            title="Chat options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-11 z-40 w-40 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)] shadow-xl py-1">
              <button
                type="button"
                onClick={handleNewChat}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold hover:bg-[var(--vs-surface-alt)]"
              >
                New Chat
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
              >
                Clear Chat
              </button>
              <button
                type="button"
                onClick={() => navigate('/ai')}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold hover:bg-[var(--vs-surface-alt)]"
              >
                Back to AI Overview
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chat Messages Area (Zero suggestion pills & zero Recent Chats bar on empty thread) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-2">
            <h2 className="text-xl font-bold">How can VitalSync AI help today?</h2>
            <p className="text-xs text-[var(--vs-text-muted)]">
              Ask about your heart rate, blood pressure, SpO2, sleep, hydration, steps, workouts, or diet plan.
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isUser = m.sender === 'USER';
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[var(--vs-primary)] text-white rounded-br-sm'
                      : 'bg-[var(--vs-surface-alt)] border border-[var(--vs-border)] rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
                <div className="flex items-center gap-2 mt-1 px-1 text-[11px] text-[var(--vs-text-muted)]">
                  <span>{m.timeText}</span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(m.text);
                      setCopiedId(m.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="inline-flex items-center gap-0.5 hover:text-[var(--vs-text)]"
                  >
                    {copiedId === m.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedId === m.id ? 'Copied' : 'Copy'}
                  </button>
                  {isUser && (
                    <button
                      type="button"
                      onClick={() => setInputText(m.text)}
                      className="inline-flex items-center gap-0.5 hover:text-[var(--vs-text)]"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="px-4 py-2.5 rounded-2xl bg-[var(--vs-surface-alt)] border border-[var(--vs-border)] text-xs text-[var(--vs-text-muted)]">
              VitalSync AI is analyzing your telemetry...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar + Disclaimer */}
      <div className="p-3 sm:p-4 border-t border-[var(--vs-border)] bg-[var(--vs-surface)] shrink-0 space-y-2">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Message VitalSync AI..."
            className="flex-1 px-4 py-2.5 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--vs-primary)]"
          />
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            className="p-2.5 rounded-2xl bg-[var(--vs-primary)] text-white disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-center text-[11px] text-[var(--vs-text-muted)]">
          VitalSync AI provides informational health guidance and does not replace professional medical advice.
        </p>
      </div>

      {/* Slide-out Chat History Drawer */}
      {drawerOpen && (
        <div className="absolute inset-0 z-50 flex">
          <div className="w-80 max-w-[85%] h-full bg-[var(--vs-surface)] border-r border-[var(--vs-border)] p-4 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-sm">Chat History</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] mb-3">
              <Search className="w-3.5 h-3.5 text-[var(--vs-text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="flex-1 bg-transparent text-xs focus:outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')}>
                  <X className="w-3.5 h-3.5 text-[var(--vs-text-muted)]" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="w-full py-2 mb-3 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <SquarePen className="w-3.5 h-3.5" /> New Chat
            </button>

            <div className="flex-1 overflow-y-auto space-y-1">
              {filteredSessions.length === 0 ? (
                <p className="text-xs text-[var(--vs-text-muted)] text-center py-6">No matching chat sessions.</p>
              ) : (
                filteredSessions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      void loadSessionMessages(s.id);
                      setDrawerOpen(false);
                    }}
                    className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-2 ${
                      s.id === activeSessionId
                        ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]'
                        : 'hover:bg-[var(--vs-surface-alt)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{s.title}</p>
                      <p className="text-[11px] text-[var(--vs-text-muted)] truncate">{s.updated_at || s.created_at}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await aiApi.deleteSession(s.id, id);
                        if (s.id === activeSessionId) handleNewChat();
                        void qc.invalidateQueries({ queryKey: ['ai-sessions'] });
                      }}
                      className="p-1 rounded-md text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
}
