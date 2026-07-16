// @ts-nocheck
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Square, Send, Sparkles, User, Bot, RefreshCw, AlertCircle, CheckCircle2, Cpu } from 'lucide-react';
import { useChat } from 'ai/react';

export default function ChatPlayground() {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [userHasScrolledUp, setUserHasScrolledUp] = useState(false);

  // Vercel AI SDK hook setup
  const { messages, input, setInput, handleSubmit, isLoading, stop, error } = useChat({
    api: '/api/chat',
    onError: (err) => {
      console.error("Chat Error:", err);
    }
  });

  // Auto-scroll logic
  const scrollToBottom = () => {
    if (chatContainerRef.current && !userHasScrolledUp) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Scroll monitor
  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      setUserHasScrolledUp(!isAtBottom);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950 p-4 shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-6 h-6 text-emerald-400 animate-pulse" />
          <h1 className="text-xl font-bold tracking-tight">Generative UI - Tool Agent Interface</h1>
        </div>
        <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full font-semibold animate-pulse">
          FE-07 Tools Active
        </span>
      </header>

      {/* Main Chat Area */}
      <div 
        ref={chatContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6"
      >
        <div className="max-w-3xl mx-auto space-y-6">
          
          {/* Messages Rendering */}
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow">
                  <Bot className="w-5 h-5" />
                </div>
              )}
              
              <div className={`p-4 rounded-2xl max-w-[85%] leading-relaxed shadow-sm space-y-4 ${
                msg.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-none' 
                  : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'
              }`}>
                
                {/* Standard Text Content */}
                {msg.content && <p className="whitespace-pre-wrap text-sm">{msg.content}</p>}

                {/* AI SDK Tools Rendering Container */}
                {msg.toolCalls?.map((toolCall) => {
                  const { toolCallId, toolName, state, args } = toolCall;

                  if (toolName === 'getPythonExecutionMetrics') {
                    return (
                      <div key={toolCallId} className="mt-3 border border-slate-700 rounded-xl bg-slate-900/80 p-4 transition-all duration-300 overflow-hidden">
                        
                        {/* State 1: Input Streaming (AI model writing tool inputs) */}
                        {state === 'call' && (
                          <div className="flex flex-col space-y-2">
                            <div className="flex items-center space-x-2 text-yellow-400">
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span className="text-xs font-semibold">Generating Execution Parameters...</span>
                            </div>
                            <div className="h-4 bg-slate-800 rounded animate-pulse w-full"></div>
                            <div className="h-4 bg-slate-800 rounded animate-pulse w-3/4"></div>
                          </div>
                        )}

                        {/* State 2: Input Available / Executing */}
                        {state === 'result-loading' && (
                          <div className="flex items-center space-x-3 text-emerald-400">
                            <Cpu className="w-5 h-5 animate-bounce" />
                            <div className="text-xs">
                              <p className="font-semibold text-slate-300">Analyzing Complexity: <span className="text-emerald-400">{(args as any).complexity}</span></p>
                              <pre className="mt-2 text-[10px] bg-slate-950 p-2 rounded text-slate-400 max-h-24 overflow-y-auto">
                                {(args as any).codeSnippet}
                              </pre>
                            </div>
                          </div>
                        )}

                        {/* State 3: Output Available (Success Card Component!) */}
                        {state === 'result' && (toolCall as any).result && (
                          <div className="space-y-3">
                            <div className="flex items-center space-x-2 text-emerald-400 border-b border-slate-800 pb-2">
                              <CheckCircle2 className="w-5 h-5" />
                              <h3 className="text-sm font-bold">Execution Health & Score Report</h3>
                            </div>
                            
                            {/* Rich Custom Component (No Raw JSON) */}
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                                <span className="block text-[10px] text-slate-500 uppercase font-bold">Score</span>
                                <span className="text-lg font-extrabold text-emerald-400">{(toolCall as any).result.efficiencyScore}%</span>
                              </div>
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                                <span className="block text-[10px] text-slate-500 uppercase font-bold">Exec Time</span>
                                <span className="text-lg font-extrabold text-blue-400">{(toolCall as any).result.executionTime}</span>
                              </div>
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                                <span className="block text-[10px] text-slate-500 uppercase font-bold">Memory</span>
                                <span className="text-lg font-extrabold text-purple-400">{(toolCall as any).result.memoryUsage}</span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-300 italic bg-emerald-500/5 p-2 rounded border border-emerald-500/10">
                              👉 {(toolCall as any).result.feedback}
                            </p>
                          </div>
                        )}

                        {/* State 4: Output Error Scenario (Designed Error State) */}
                        {state === 'error' && (
                          <div className="flex items-start space-x-3 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg text-rose-400">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <div className="text-xs">
                              <h4 className="font-bold">Tool Execution Failed</h4>
                              <p className="mt-1 text-slate-400 text-[11px]">{(toolCall as any).error?.message || "Internal server crash during optimization analyze pipeline."}</p>
                            </div>
                          </div>
                        )}

                      </div>
                    );
                  }
                  return null;
                })}

              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow">
                  <User className="w-5 h-5" />
                </div>
              )}
            </div>
          ))}

          {/* Thinking / Typing Loading state */}
          {isLoading && messages[messages.length - 1]?.role === 'user' && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700 rounded-tl-none w-[120px]">
                <div className="flex space-x-1.5 justify-center items-center py-1">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-200" />
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-300" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input controls */}
      <footer className="bg-slate-950 border-t border-slate-800 p-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex items-center space-x-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me to analyze Python code (e.g., 'Analyze recursive fibonacci')"
              disabled={isLoading}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:border-emerald-500 text-slate-100 disabled:opacity-50 text-sm"
            />
            {isLoading && (
              <button
                type="button"
                onClick={stop}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-rose-400 hover:text-rose-300 transition"
                title="Stop streaming"
              >
                <Square className="w-5 h-5 fill-rose-400" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-xl transition disabled:opacity-40 flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </footer>
    </div>
  );
}