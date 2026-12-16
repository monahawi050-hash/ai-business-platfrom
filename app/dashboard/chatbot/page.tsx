"use client";

import { useState } from "react";

type Message = {
id: number;
text: string;
sender: "user" | "bot";
};

export default function ChatbotPage() {
const [message, setMessage] = useState("");
const [messages, setMessages] = useState<Message[]>([]);
const [isLoading, setIsLoading] = useState(false);

async function sendMessage() {
const text = message.trim();
if (!text || isLoading) return;

const userMessage: Message = {
  id: Date.now(),
  text,
  sender: "user",
};

const updatedMessages = [...messages, userMessage];
setMessages(updatedMessages);
setMessage("");
setIsLoading(true);

try {
  const apiMessages = updatedMessages.map((msg) => ({
    role: msg.sender === "user" ? "user" : "assistant",
    content: msg.text,
  }));

  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: apiMessages }),
  });

  const data = await res.json();

  const botMessage: Message = {
    id: Date.now() + 1,
    text: res.ok
      ? data.reply
      : `خطأ: ${data.error || "تعذر الاتصال بالمساعد"}`,
    sender: "bot",
  };

  setMessages((prev) => [...prev, botMessage]);
} catch {
  setMessages((prev) => [
    ...prev,
    {
      id: Date.now() + 1,
      text: "تعذر الاتصال بالخادم، حاول مرة أخرى.",
      sender: "bot",
    },
  ]);
} finally {
  setIsLoading(false);
}
}

return (
<main dir="rtl" className="min-h-screen bg-gray-50 p-6">
<div className="mx-auto max-w-5xl">
<h1 className="mb-2 text-3xl font-bold text-gray-900">
الشات بوت الذكي
</h1>

    <p className="mb-6 text-gray-700">
      إدارة محادثات عملائك باستخدام الذكاء الاصطناعي
    </p>

    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="font-bold text-gray-900">
          مساعد خدمة العملاء
        </h2>
        <p className="mt-1 text-sm text-green-600">
          متصل بالذكاء الاصطناعي
        </p>
      </div>

      <div className="flex min-h-96 flex-col gap-4 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="m-auto text-center">
            <div className="mb-4 text-5xl">🤖</div>
            <h3 className="font-bold text-gray-900">
              أهلاً بك في المساعد الذكي
            </h3>
            <p className="mt-2 text-sm text-gray-700">
              اكتب رسالة لبدء المحادثة وتجربة الذكاء الاصطناعي
            </p>
          </div>
        ) : (
          messages.map((item) => (
            <div
              key={item.id}
              className={`max-w-[80%] rounded-2xl p-4 ${
                item.sender === "user"
                  ? "mr-auto bg-blue-600 text-white"
                  : "ml-auto bg-gray-100 text-gray-900"
              }`}
            >
              {item.text}
            </div>
          ))
        )}

        {isLoading && (
          <div className="ml-auto max-w-[80%] rounded-2xl bg-gray-100 p-4 text-sm text-gray-600">
            جاري كتابة الرد...
          </div>
        )}
      </div>

      <div className="flex gap-3 border-t p-4">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          placeholder="اكتب رسالتك هنا..."
          disabled={isLoading}
          className="flex-1 rounded-xl border border-gray-300 bg-white p-3 !text-black placeholder:text-gray-500 outline-none focus:border-blue-500 disabled:bg-gray-100"
        />

        <button
          onClick={sendMessage}
          disabled={isLoading}
          className="rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:bg-blue-400"
        >
          إرسال
        </button>
      </div>
    </div>
  </div>
</main>
);
}