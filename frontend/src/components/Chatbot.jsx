import React, { useState, useRef, useEffect } from "react";
import { chatbotQuery } from "../api";

export default function Chatbot({ language }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi! I'm your College AI assistant. Ask me anything about colleges!" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Stop everything when closed
  const handleClose = () => {
    // Stop speech synthesis
    window.speechSynthesis.cancel();
    // Stop microphone
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    setListening(false);
    setOpen(false);
  };

  const handleOpen = () => setOpen(true);

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const langMap = { English: "en-US", Hindi: "hi-IN", Telugu: "te-IN" };
    utter.lang = langMap[language] || "en-US";
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await chatbotQuery(text, language);
      const botText = res.data.response;
      setMessages((prev) => [...prev, { role: "bot", text: botText }]);
      if (open) speak(botText);
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "Sorry, something went wrong." }]);
    }
    setLoading(false);
  };

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Voice not supported in this browser.");
    if (listening) {
      try { recognitionRef.current?.stop(); } catch {}
      setListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    const langMap = { English: "en-US", Hindi: "hi-IN", Telugu: "te-IN" };
    recognition.lang = langMap[language] || "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      sendMessage(transcript);
    };
    recognition.start();
    recognitionRef.current = recognition;
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={open ? handleClose : handleOpen}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl flex items-center justify-center text-2xl z-50 transition-transform hover:scale-110"
        title={open ? "Close chatbot" : "Open chatbot"}
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 w-80 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200">
          {/* Header */}
          <div className="bg-blue-700 text-white px-4 py-3 rounded-t-2xl flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">🤖 College AI Assistant</p>
              <p className="text-xs text-blue-200">{language} • {listening ? "🎤 Listening..." : "Ready"}</p>
            </div>
            <button
              onClick={handleClose}
              className="w-7 h-7 bg-blue-600 hover:bg-red-500 rounded-full flex items-center justify-center text-sm transition"
              title="Close"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-gray-100 text-gray-800 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-3 py-2 rounded-xl text-sm text-gray-500 animate-pulse">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              placeholder="Ask about colleges..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={startVoice}
              className={`px-3 py-2 rounded-lg text-sm transition ${
                listening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 hover:bg-gray-200"
              }`}
              title={listening ? "Stop listening" : "Voice input"}
            >
              🎤
            </button>
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-40"
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
