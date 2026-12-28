import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Bot, User, ChevronRight } from "lucide-react";
import "./HomeChatbot.css";

export default function HomeChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello! Welcome to BidPilot AI. How can I help you?" }
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    "What is BidPilot?",
    "How does tender discovery work?",
    "Explain AI tender compliance.",
    "How does win probability prediction work?",
    "How can I prepare a bid?",
    "Explain document management."
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [isOpen, messages]);

  const handleSendMessage = (textToSend) => {
    const query = textToSend || inputValue;
    if (!query.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    if (!textToSend) setInputValue("");

    setTimeout(() => {
      const lower = query.toLowerCase().trim();
      let aiResponseText = "I am not sure I understand that question. You can ask about BidPilot overview, tender discovery, compliance, win probability predictions, bid preparation, or document management!";

      if (lower.includes("compliance") || lower.includes("tender compliance") || lower.includes("ai tender compliance")) {
        aiResponseText = "AI tender compliance performs requirement-by-requirement compliance verification, maps supporting evidence, flags missing documents or certifications, and highlights areas needing manual review before bid submission.";
      } else if (lower.includes("what is bidpilot") || lower.includes("bidpilot overview") || (lower.includes("bidpilot") && lower.includes("is"))) {
        aiResponseText = "BidPilot is a next-generation AI-powered bidding and RFP platform that automates eligibility checks, streamlines proposal preparation, and manages collaborative bid pipelines across your enterprise.";
      } else if (lower.includes("tender discovery") || lower.includes("discovery work") || lower.includes("discover")) {
        aiResponseText = "Tender discovery aggregates global RFPs, applies intelligent filters, and automatically matches opportunities with your organization qualification in real time.";
      } else if (lower.includes("win probability") || lower.includes("prediction") || lower.includes("probability")) {
        aiResponseText = "Win probability prediction uses advanced AI models analyzing historical performance, win rates, competitor patterns, and tender criteria to calculate success probability scores.";
      } else if (lower.includes("prepare a bid") || lower.includes("bid preparation") || lower.includes("prepare")) {
        aiResponseText = "Bid preparation leverages generative AI to assist in drafting executive summaries, customizing technical responses, and structuring pricing tables tailored to each tender.";
      } else if (lower.includes("document management") || lower.includes("document") || lower.includes("repository")) {
        aiResponseText = "Document management provides a secure enterprise repository for storing, categorizing, and organizing past proposals, corporate certifications, and compliance records with strict access controls.";
      } else if (lower.includes("feature")) {
        aiResponseText = "BidPilot features include AI Go/No-Go analysis, automated proposal writing, secure document repositories, collaborative Kanban pipelines, and strict tenant isolation.";
      }

      setMessages((prev) => [...prev, { sender: "ai", text: aiResponseText }]);
    }, 600);
  };

  return (
    <div className="home-chatbot-container fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chatbot-fab group relative flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-[#14B8A6] to-[#5EEAD4] text-[#0B1215] rounded-2xl shadow-2xl shadow-teal-900/50 hover:scale-105 transition-all duration-300 ring-2 ring-white/20 focus:outline-none"
          aria-label="Open BidPilot AI Chatbot"
        >
          <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-teal-200 animate-pulse" />
          <MessageSquare className="w-6 h-6 transition-transform group-hover:rotate-12" />
        </button>
      )}

      {isOpen && (
        <div className="chatbot-window flex flex-col w-[90vw] sm:w-[380px] h-[520px] bg-[#111C20] border border-[#26383D] rounded-2xl shadow-2xl shadow-black/80 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#162429] border-b border-[#26383D]">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#14B8A6] to-[#5EEAD4] text-[#0B1215] flex items-center justify-center font-bold shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#162429] rounded-full"></span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                  <span>BidPilot AI Assistant</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" />
                </h3>
                <p className="text-[11px] text-slate-400">Ask anything about our AI bidding platform</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-[#26383D]/50 rounded-lg transition-colors"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0B1215]/50">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start space-x-2.5 ${
                  msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.sender === "user"
                      ? "bg-[#14B8A6] text-[#0B1215]"
                      : "bg-[#162429] border border-[#26383D] text-[#5EEAD4]"
                  }`}
                >
                  {msg.sender === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>
                <div
                  className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                    msg.sender === "user"
                      ? "bg-[#14B8A6] text-[#0B1215] font-medium rounded-tr-sm"
                      : "bg-[#162429] border border-[#26383D] text-slate-200 rounded-tl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-3 py-2 bg-[#111C20] border-t border-[#26383D]/60 overflow-x-auto flex space-x-1.5 no-scrollbar">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="px-2.5 py-1 text-[11px] font-medium bg-[#162429] hover:bg-[#1f3137] text-[#5EEAD4] border border-[#26383D] rounded-full whitespace-nowrap transition-colors flex items-center space-x-1 shrink-0"
              >
                <span>{prompt}</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#162429] border-t border-[#26383D] flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about tenders, bids, AI..."
              className="flex-1 bg-[#0B1215] text-slate-100 placeholder-slate-500 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#26383D] focus:outline-none focus:border-[#14B8A6] transition-colors"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="p-2.5 bg-[#14B8A6] hover:bg-teal-600 disabled:opacity-40 disabled:hover:bg-[#14B8A6] text-[#0B1215] rounded-xl transition-all shadow-sm"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
