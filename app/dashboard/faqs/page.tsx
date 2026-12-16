"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type FAQ = {
id: number;
question: string;
answer: string;
};

export default function FAQsPage() {
const supabase = createClient();

const [faqs, setFaqs] = useState<FAQ[]>([]);
const [question, setQuestion] = useState("");
const [answer, setAnswer] = useState("");
const [userId, setUserId] = useState("");
const [loading, setLoading] = useState(true);

async function loadFAQs() {
const { data: { user } } = await supabase.auth.getUser();

if (!user) {
  setLoading(false);
  return;
}

setUserId(user.id);

const { data, error } = await supabase
  .from("FAQs")
  .select("id, question, answer")
  .eq("user_id", user.id)
  .order("id", { ascending: false });

if (error) {
  alert("حدث خطأ أثناء تحميل الأسئلة: " + error.message);
} else {
  setFaqs(data || []);
}

setLoading(false);
}

useEffect(() => {
loadFAQs();
}, []);

async function addFAQ(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();

if (!userId) {
  alert("يجب تسجيل الدخول أولاً");
  return;
}

const { error } = await supabase.from("FAQs").insert({
  user_id: userId,
  question,
  answer,
});

if (error) {
  alert("تعذر إضافة السؤال: " + error.message);
  return;
}

setQuestion("");
setAnswer("");

await loadFAQs();
alert("تمت إضافة السؤال بنجاح");
}

async function deleteFAQ(id: number) {
if (!confirm("هل أنت متأكد من حذف السؤال؟")) return;

const { error } = await supabase
  .from("FAQs")
  .delete()
  .eq("id", id)
  .eq("user_id", userId);

if (error) {
  alert("تعذر حذف السؤال: " + error.message);
  return;
}

await loadFAQs();
alert("تم حذف السؤال بنجاح");
}

async function editFAQ(faq: FAQ) {
const newQuestion = prompt("السؤال:", faq.question);
if (newQuestion === null || !newQuestion.trim()) return;

const newAnswer = prompt("الإجابة:", faq.answer);
if (newAnswer === null || !newAnswer.trim()) return;

const { error } = await supabase
  .from("FAQs")
  .update({
    question: newQuestion.trim(),
    answer: newAnswer.trim(),
  })
  .eq("id", faq.id)
  .eq("user_id", userId);

if (error) {
  alert("تعذر تعديل السؤال: " + error.message);
  return;
}

await loadFAQs();
alert("تم تعديل السؤال بنجاح");
}

return (
<main dir="rtl" className="min-h-screen bg-gray-50 p-6 text-gray-900">
<div className="mx-auto max-w-4xl space-y-6">
<h1 className="text-3xl font-bold">الأسئلة الشائعة</h1>

    <form
      onSubmit={addFAQ}
      className="space-y-4 rounded-xl bg-white p-6 shadow"
    >
      <h2 className="text-xl font-bold">إضافة سؤال جديد</h2>

      <input
        className="w-full rounded-lg border p-3"
        placeholder="اكتبي السؤال"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        required
      />

      <textarea
        className="w-full rounded-lg border p-3"
        placeholder="اكتبي الإجابة"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        required
      />

      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-6 py-3 text-white"
      >
        إضافة السؤال
      </button>
    </form>

    <section className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-xl font-bold">أسئلة شركتك</h2>

      {loading ? (
        <p>جاري تحميل الأسئلة...</p>
      ) : faqs.length === 0 ? (
        <p>لا توجد أسئلة مضافة حتى الآن.</p>
      ) : (
        faqs.map((faq) => (
          <div
            key={faq.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
          >
            <div>
              <h3 className="font-bold">{faq.question}</h3>
              <p className="mt-2 text-sm text-gray-600">{faq.answer}</p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => editFAQ(faq)}
                className="rounded-lg bg-amber-500 px-4 py-2 text-white"
              >
                تعديل
              </button>

              <button
                type="button"
                onClick={() => deleteFAQ(faq.id)}
                className="rounded-lg bg-red-600 px-4 py-2 text-white"
              >
                حذف
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  </div>
</main>
);
}