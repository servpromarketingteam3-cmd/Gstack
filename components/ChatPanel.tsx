"use client";

import { AccountData, ChatMessage } from "@/lib/types";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, MessageSquare } from "lucide-react";
import clsx from "clsx";

interface Props {
  accounts: AccountData[];
}

const SUGGESTIONS = [
  "What's leaking the most spend?",
  "Pause all underperforming campaigns in Elmhurst",
  "Which account has the best ROAS?",
  "What should I prioritize this week?",
];

export function ChatPanel({ accounts }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, accounts }),
      });
      const json = await res.json();
      const reply: ChatMessage = {
        role: "assistant",
        content: json.reply ?? json.error ?? "Something went wrong.",
      };
      setMessages([...next, reply]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: `Error: ${e}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-[#141414] overflow-hidden flex flex-col" style={{ height: 480 }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-4 border-b border-white/8">
        <MessageSquare size={16} className="text-orange-400" />
        <h2 className="font-semibold text-white">Ask the AI</h2>
        <span className="ml-auto text-xs text-gray-500">Powered by Claude</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Bot size={32} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">Ask anything about your campaigns</p>
            <p className="text-gray-600 text-sm mt-1 mb-6">I can analyze performance, find leaks, and make changes.</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={clsx(
              "flex gap-3",
              msg.role === "user" ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div
              className={clsx(
                "flex-shrink-0 h-7 w-7 rounded-full flex items-center justify-center",
                msg.role === "user" ? "bg-orange-600" : "bg-gray-700"
              )}
            >
              {msg.role === "user" ? (
                <User size={14} className="text-white" />
              ) : (
                <Bot size={14} className="text-white" />
              )}
            </div>
            <div
              className={clsx(
                "max-w-[80%] rounded-xl px-4 py-3 text-sm",
                msg.role === "user"
                  ? "bg-orange-600/20 text-white"
                  : "bg-white/8 text-gray-200"
              )}
            >
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 h-7 w-7 rounded-full bg-gray-700 flex items-center justify-center">
              <Bot size={14} className="text-white" />
            </div>
            <div className="bg-white/8 rounded-xl px-4 py-3">
              <Loader2 size={14} className="animate-spin text-gray-400" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/8 px-4 py-3">
        <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
            placeholder="Ask about campaigns, budgets, or request changes…"
            className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
            disabled={loading}
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            className="flex-shrink-0 rounded-md bg-orange-600 p-1.5 text-white transition-colors hover:bg-orange-700 disabled:opacity-40"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
