"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquareCode, Send, Sparkles, HelpCircle, Trash2 } from "lucide-react";
import { MessageBubble } from "@/components/ai/MessageBubble";
import { ThinkingIndicator } from "@/components/ai/ThinkingIndicator";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import { ChatMessage } from "@/types/ai";

export default function AskPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const [conversationId] = useState(() => {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
    return `session-${Date.now()}`;
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchSuggestions = async () => {
    try {
      const res = await api.getSuggestions();
      setSuggestions(res.suggestions);
    } catch (err) {
      console.warn("Suggestions error:", err);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, thinking]);

  const handleSend = async (queryText?: string) => {
    const q = (queryText || input).trim();
    if (!q || thinking) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: q,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    try {
      const response = await api.askQuestion(q, conversationId);
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.answer,
        response: response,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Error asking AI agent: ${err.message || "Failed to process query."}`,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="flex flex-col h-[85vh] max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <MessageSquareCode className="w-6 h-6 text-purple-400" />
            Ask DataNova AI
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Ask natural language questions. AI inspects schema, generates read-only SQL, and produces grounded answers.
          </p>
        </div>

        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setMessages([])} icon={<Trash2 className="w-3.5 h-3.5" />}>
            Clear Chat
          </Button>
        )}
      </div>

      {/* Messages Workspace */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-xl shadow-purple-500/10">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">What would you like to understand?</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                Type any question below or click a dynamically generated suggestion based on your database schema.
              </p>
            </div>

            {/* Dynamic Suggestions */}
            {suggestions.length > 0 && (
              <div className="w-full max-w-xl space-y-2">
                <div className="flex items-center justify-center gap-1 text-[11px] font-mono text-slate-500 uppercase">
                  <HelpCircle className="w-3.5 h-3.5" /> Suggested Schema Questions
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestions.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(sug)}
                      className="p-3 rounded-xl bg-slate-900/60 hover:bg-purple-900/20 border border-slate-800 hover:border-purple-500/30 text-xs font-mono text-slate-300 text-left transition-all hover:scale-[1.01]"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}

        {thinking && <ThinkingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Toolbar */}
      <Card glass className="p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your database anything... (e.g. 'Show total sales by city' or 'Who is top customer?')"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-sans px-2"
          />
          <Button variant="glow" type="submit" loading={thinking} icon={<Send className="w-4 h-4" />}>
            Ask AI
          </Button>
        </form>
      </Card>
    </div>
  );
}
