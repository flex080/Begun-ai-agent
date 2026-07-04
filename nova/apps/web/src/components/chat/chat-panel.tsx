'use client';

import { useState, useRef, useEffect, useCallback, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagneticButton } from '@/components/effects/magnetic-button';
import { TerminalTyping } from '@/components/effects/terminal-typing';
import { AgentWebSocket } from '@/lib/websocket';
import { getWebSocketUrl, listConversations, deleteConversation as deleteConvApi } from '@/lib/api';
import type { ConversationMeta } from '@/lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

const thinkingMessages = [
  '🤔 Thinking...',
  '🧠 Processing...',
  '⚡ Computing...',
  '✨ Analyzing...',
  '🔮 Reasoning...',
  '💡 Working on it...',
];

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState<ConversationMeta[]>([]);
  const [currentConvId, setCurrentConvId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<AgentWebSocket | null>(null);
  const assistantIdRef = useRef<string | null>(null);
  const thinkingInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startThinkingCycle = useCallback(() => {
    let i = 0;
    setStatusText(thinkingMessages[0]);
    thinkingInterval.current = setInterval(() => {
      i = (i + 1) % thinkingMessages.length;
      setStatusText(thinkingMessages[i]);
    }, 2000);
  }, []);

  const stopThinkingCycle = useCallback(() => {
    if (thinkingInterval.current) {
      clearInterval(thinkingInterval.current);
      thinkingInterval.current = null;
    }
    setStatusText('');
  }, []);

  const fetchConversations = useCallback(async () => {
    try {
      const convs = await listConversations();
      setConversations(convs);
    } catch {
      // backend might not be running
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const connectWs = useCallback(
    (onReady?: () => void) => {
      const ws = new AgentWebSocket(getWebSocketUrl('/ws/agent'));
      wsRef.current = ws;

      ws.on('connected', () => {
        if (currentConvId) {
          ws.send({ type: 'load', conversation_id: currentConvId });
        }
        onReady?.();
      });

      ws.on('conversation_loaded', (data) => {
        const d = data as { id: string; messages: Array<{ role: string; content: string }> };
        setCurrentConvId(d.id);
        const loaded: Message[] = d.messages.map((m, i) => ({
          id: `${d.id}-${i}`,
          role: m.role as Message['role'],
          content: m.content,
          timestamp: Date.now() - (d.messages.length - i) * 1000,
        }));
        setMessages(loaded);
      });

      ws.on('message', (data) => {
        const d = data as { content: string; role: string };
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantIdRef.current
              ? { ...m, content: m.content + d.content }
              : m
          )
        );
      });

      ws.on('status', (data) => {
        const d = data as { status: string };
        if (d.status === 'thinking') {
          setIsLoading(true);
          startThinkingCycle();
        }
      });

      ws.on('complete', () => {
        setIsLoading(false);
        setStreamingMessageId(null);
        assistantIdRef.current = null;
        stopThinkingCycle();
        fetchConversations();
      });

      ws.on('error', (data) => {
        const d = data as { message: string };
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantIdRef.current
              ? { ...m, content: `❌ Error: ${d.message || 'Unknown error'}` }
              : m
          )
        );
        setIsLoading(false);
        setStreamingMessageId(null);
        assistantIdRef.current = null;
        stopThinkingCycle();
      });

      ws.connect();

      return ws;
    },
    [currentConvId, startThinkingCycle, stopThinkingCycle, fetchConversations]
  );

  useEffect(() => {
    const ws = connectWs();
    fetchConversations();
    return () => {
      ws.disconnect();
      stopThinkingCycle();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadConversation = useCallback(
    (convId: string) => {
      setShowHistory(false);
      setMessages([]);
      setCurrentConvId(convId);
      wsRef.current?.disconnect();
      const ws = connectWs();
      wsRef.current = ws;
    },
    [connectWs]
  );

  const startNewChat = useCallback(() => {
    setShowHistory(false);
    setMessages([]);
    setCurrentConvId(null);
    wsRef.current?.disconnect();
    const ws = connectWs();
    wsRef.current = ws;
  }, [connectWs]);

  const deleteConversation = useCallback(
    async (e: React.MouseEvent, convId: string) => {
      e.stopPropagation();
      try {
        await deleteConvApi(convId);
        setConversations((prev) => prev.filter((c) => c.id !== convId));
        if (currentConvId === convId) {
          startNewChat();
        }
      } catch {
        // silent
      }
    },
    [currentConvId, startNewChat]
  );

  const onSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!input.trim() || isLoading) return;

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: input.trim(),
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsLoading(true);
      startThinkingCycle();

      const assistantId = (Date.now() + 1).toString();
      assistantIdRef.current = assistantId;
      setStreamingMessageId(assistantId);
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', content: '', timestamp: Date.now() },
      ]);

      wsRef.current?.send({ type: 'chat', message: userMessage.content });
    },
    [input, isLoading, startThinkingCycle]
  );

  const onStop = () => {
    wsRef.current?.disconnect();
    setIsLoading(false);
    setStreamingMessageId(null);
    assistantIdRef.current = null;
    stopThinkingCycle();
    const ws = connectWs();
    wsRef.current = ws;
  };

  const onClear = () => {
    setMessages([]);
  };

  return (
    <div className="flex h-full">
      {/* Conversation History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden border-r border-purple-500/10 shrink-0"
          >
            <div className="w-[260px] h-full flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-purple-500/10">
                <h2 className="text-xs font-semibold text-purple-300/80 tracking-wider uppercase">History</h2>
                <button
                  onClick={startNewChat}
                  className="text-[10px] px-2.5 py-1 rounded-lg font-medium transition-all"
                  style={{ background: 'rgba(139,92,246,0.1)', color: '#8B5CF6', border: '1px solid rgba(139,92,246,0.15)' }}
                >
                  + New Chat
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {conversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center px-4">
                    <p className="text-[10px] text-purple-300/30">No conversation history yet</p>
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <motion.button
                      key={conv.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => loadConversation(conv.id)}
                      className="w-full text-left p-2.5 rounded-xl transition-all group relative"
                      style={{
                        background: currentConvId === conv.id ? 'rgba(139,92,246,0.08)' : 'transparent',
                        border: currentConvId === conv.id ? '1px solid rgba(139,92,246,0.15)' : '1px solid transparent',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-white/70 truncate">{conv.title}</p>
                          <p className="text-[10px] text-purple-300/30 mt-0.5">
                            {conv.message_count} messages · {new Date(conv.updated_at * 1000).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={(e) => deleteConversation(e, conv.id)}
                          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-500/10"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </motion.button>
                  ))
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* History Toggle + Conv Info Bar */}
        <div className="flex items-center justify-between px-5 py-2 border-b border-purple-500/10 shrink-0">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="flex items-center gap-1.5 text-[10px] text-purple-300/40 hover:text-purple-300/70 transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            History
          </button>
          {currentConvId && messages.length > 0 && (
            <span className="text-[10px] text-purple-300/20">
              {messages.filter((m) => m.role === 'user').length} messages
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.length === 0 && !isLoading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                >
                  <div className="text-5xl mb-3">✨</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="text-2xl font-bold text-white/20 mb-1" style={{ textShadow: '0 0 40px rgba(139,92,246,0.2)' }}>
                    BEGUN
                  </div>
                  <p className="text-xs text-purple-300/30">Your AI workspace assistant 🚀</p>
                </motion.div>
                {conversations.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="pt-4"
                  >
                    <p className="text-[10px] text-purple-300/30 mb-2">Recent conversations</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {conversations.slice(0, 5).map((conv) => (
                        <button
                          key={conv.id}
                          onClick={() => loadConversation(conv.id)}
                          className="px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all hover:bg-purple-500/10"
                          style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.1)', color: 'rgba(167,139,250,0.5)' }}
                        >
                          {conv.title}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-[10px] text-purple-300/20"
                >
                  Send a message to get started 💬
                </motion.p>
              </div>
            </div>
          )}
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className="flex items-start gap-2 max-w-[80%]">
                  {msg.role !== 'user' && (
                    <motion.div
                      className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/20 flex items-center justify-center text-xs shrink-0 mt-1 border border-purple-400/20"
                      whileHover={{ scale: 1.1 }}
                    >
                      ✨
                    </motion.div>
                  )}
                  <div>
                    <div
                      className={`px-4 py-2.5 text-sm ${
                        msg.role === 'user'
                          ? 'glass-panel-strong text-white rounded-2xl rounded-br-md'
                          : msg.role === 'system'
                          ? 'glass-light text-purple-300/70 rounded-xl'
                          : 'glass-panel text-purple-100 rounded-2xl rounded-bl-md'
                      }`}
                    >
                      {msg.role === 'assistant' && msg.id === streamingMessageId ? (
                        <TerminalTyping text={msg.content} speed={15} showCursor={false} />
                      ) : (
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1 px-1">
                      {msg.role === 'assistant' && (
                        <span className="text-[10px] text-purple-300/20">✨ BEGUN</span>
                      )}
                      {msg.timestamp && (
                        <span className="text-[10px] text-purple-300/20">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && !streamingMessageId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/20 flex items-center justify-center text-xs shrink-0 mt-1 border border-purple-400/20">
                ✨
              </div>
              <div className="glass-panel rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="text-sm"
                  >
                    ⏳
                  </motion.span>
                  <motion.span
                    className="text-xs text-purple-300/70"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {statusText || '🤔 Thinking...'}
                  </motion.span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        <form onSubmit={onSubmit} className="border-t border-purple-500/10 p-4 glass-light rounded-none">
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Send a message... 💬"
                rows={1}
                className="w-full bg-transparent border border-purple-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-purple-300/30 resize-none focus:outline-none focus:ring-1 focus:ring-purple-500/40 focus:border-purple-500/40 transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    onSubmit(e);
                  }
                }}
              />
            </div>
            {isLoading ? (
              <MagneticButton
                type="button"
                onClick={onStop}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-white cursor-pointer border-0"
                style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.3)' }}
                strength={0.3}
              >
                <span className="flex items-center gap-1.5">
                  <span>⏹</span>
                  Stop
                </span>
              </MagneticButton>
            ) : (
              <MagneticButton
                type="submit"
                disabled={!input.trim()}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-white cursor-pointer border-0 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.2))',
                  border: '1px solid rgba(139,92,246,0.3)',
                }}
                strength={0.3}
              >
                <span className="flex items-center gap-1.5">
                  <span>🚀</span>
                  Send
                </span>
              </MagneticButton>
            )}
          </div>
          {messages.length > 0 && (
            <div className="flex justify-between mt-2">
              <span className="text-[10px] text-purple-300/20">
                {currentConvId ? 'Chat saved automatically' : 'New conversation'}
              </span>
              <button
                type="button"
                onClick={onClear}
                className="text-[10px] text-purple-300/30 hover:text-purple-300/60 transition-colors bg-transparent border-0 cursor-pointer"
              >
                🗑 Clear
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
