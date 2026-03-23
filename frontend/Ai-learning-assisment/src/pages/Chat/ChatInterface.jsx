import React, { useState, useEffect, useRef } from "react";
import { Send, Bot, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import aiService from "../../services/aiServices";
import Spinner from "../../components/common/Spinner";
import MarkdownRenderer from "../../components/common/MarkdownRenderer";

const ChatInterface = ({ documentId }) => {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const bottomRef = useRef(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  /* ===============================
      Load Chat History
  =============================== */
  useEffect(() => {
    if (!documentId) {
      setInitialLoading(false);
      return;
    }

    const fetchHistory = async () => {
      try {
        const res = await aiService.getChatHistory(documentId);
        if (res?.data?.messages) {
          setMessages(res.data.messages);
        } else if (Array.isArray(res?.messages)) {
          setMessages(res.messages);
        } else {
          setMessages([]);
        }
      } catch (err) {
        // First time chat → no history yet, that's fine
        setMessages([]);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchHistory();
  }, [documentId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  /* ===============================
      Send Message
  =============================== */
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await aiService.chat(documentId, message);

      const aiMessage = {
        role: "assistant",
        content:
          res?.data?.answer ||
          res?.answer ||
          res?.data?.message ||
          res?.message ||
          "No response from AI",
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ AI failed to respond. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
      Initial Loading
  =============================== */
  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    );
  }

  /* ===============================
      UI
  =============================== */
  return (
    <div className="flex flex-col h-full">

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">

        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <Bot size={26} className="text-indigo-400" />
            </div>
            <p className="text-gray-500 font-medium text-sm">AI Document Assistant</p>
            <p className="text-gray-400 text-xs max-w-xs">
              Ask anything about this document. I'll read through it and answer your questions.
            </p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-end gap-2 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mb-1">
                <Bot size={14} className="text-indigo-600" />
              </div>
            )}

            <div
              className={`max-w-xl px-4 py-3 rounded-2xl text-sm shadow-sm ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
              }`}
            >
              <MarkdownRenderer content={msg.content} />
            </div>

            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 mb-1">
                <User size={14} className="text-white" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-end gap-2 justify-start">
            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-indigo-600" />
            </div>
            <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <div className="border-t bg-white p-4">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all"
        >
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask AI about this document..."
            className="flex-1 bg-transparent text-sm focus:outline-none text-gray-800 placeholder-gray-400"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="bg-indigo-600 text-white p-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={15} />
          </button>
        </form>
      </div>

    </div>
  );
};

export default ChatInterface;