"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

export default function ChatbotMsg() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hai, saya AJS-BOT. Ada yang bisa saya bantu?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  // auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // kirim pesan
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", text: input };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/chatbot/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: input,
            history: messages.map((msg) => ({
              role: msg.role === "user" ? "user" : "model",
              parts: [{ text: msg.text }],
            })),
          }),
        },
      );

      const data = await res.json();

      const botReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Maaf, terjadi kesalahan.";

      setMessages((prev) => [...prev, { role: "bot", text: botReply }]);
    } catch (error: unknown) {
      let message = "Server error 😢";

      if (error instanceof Error) {
        message = error.message;
      }

      setMessages((prev) => [...prev, { role: "bot", text: message }]);
    }

    setLoading(false);
  };

  return (
    <div className="fixed right-8 bottom-8 z-[9999]">
      {/* BUTTON */}
      {!isOpen && (
        <button
          className="group relative flex h-[80px] w-[80px] items-center justify-center overflow-hidden rounded-full bg-white p-4 shadow-lg transition-all duration-300 hover:w-60 hover:rounded-[20px] hover:bg-blue-600 dark:bg-gray-800"
          onClick={() => setIsOpen(true)}
        >
          <Image
            src="/images/chatbot-svgrepo-com.png"
            alt="Chatbot"
            width={40}
            height={40}
          />
          <p className="ml-3 hidden font-semibold text-white group-hover:block">
            Tanya AJS-BOT
          </p>
        </button>
      )}

      {/* CHATBOX */}
      {isOpen && (
        <div className="fixed right-8 bottom-8 flex h-[500px] w-[400px] flex-col rounded-[20px] bg-white shadow-lg dark:bg-gray-800">
          {/* HEADER */}
          <div className="flex h-[60px] items-center justify-between rounded-t-[20px] bg-blue-600 px-4">
            <div className="flex items-center">
              <Image
                src="/images/chatbot-svgrepo-com.png"
                alt="Chatbot"
                width={40}
                height={40}
              />
              <p className="ml-3 font-semibold text-white">Tanya AJS-BOT</p>
            </div>

            <button onClick={() => setIsOpen(false)} className="text-white">
              ✕
            </button>
          </div>

          {/* CHAT AREA */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${
                  msg.role === "user"
                    ? "flex-row-reverse items-center gap-x-3"
                    : "items-center space-x-3"
                }`}
              >
                <Image
                  src={
                    msg.role === "user"
                      ? "/images/user-svgrepo-com.png"
                      : "/images/chatbot-svgrepo-com.png"
                  }
                  alt="avatar"
                  width={40}
                  height={40}
                />

                <div className="flex-1 rounded-lg bg-gray-100 p-4 text-sm dark:bg-gray-700">
                  <p className="font-semibold text-gray-700 dark:text-white">
                    {msg.role === "user" ? "User" : "AJS-BOT"}
                  </p>

                  <div className="mt-2 text-gray-600 dark:text-gray-300">
                    <ReactMarkdown remarkPlugins={[remarkBreaks]}>
                      {msg.text.replace(/\\n/g, "\n")}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}

            {/* LOADING */}
            {loading && (
              <div className="flex items-center space-x-3">
                <Image
                  src="/images/chatbot-svgrepo-com.png"
                  alt="bot"
                  width={40}
                  height={40}
                />

                <div className="flex gap-1 rounded-lg bg-gray-200 p-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 delay-150"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 delay-300"></span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* INPUT */}
          <div className="border-t p-4 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                type="text"
                placeholder="Ketik pesan..."
                className="w-full rounded border px-3 py-2 text-sm dark:bg-gray-800 dark:text-white"
              />

              <button
                onClick={sendMessage}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Kirim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
