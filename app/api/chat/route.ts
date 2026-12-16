import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: Request) {
try {
const supabase = await createClient();
const {
data: { user },
} = await supabase.auth.getUser();

if (!user) {
  return NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 });
}

const { messages } = await req.json();
const lastUserMessage = messages[messages.length - 1]?.content;

const [{ data: company }, { data: services }, { data: faqs }] = await Promise.all([
  supabase.from("Profiles").select("company_name, business_activity").eq("user_id", user.id).maybeSingle(),
  supabase.from("Services").select("service_name, description, price").eq("user_id", user.id),
  supabase.from("FAQs").select("question, answer").eq("user_id", user.id),
]);

const servicesInfo = services?.length
  ? services.map((s) => `- ${s.service_name}: ${s.description || ""} (${s.price ?? "غير محدد"} ريال)`).join("\n")
  : "لا توجد خدمات مضافة.";

const faqsInfo = faqs?.length
  ? faqs.map((f) => `س: ${f.question}\nج: ${f.answer}`).join("\n")
  : "لا توجد أسئلة شائعة.";

const systemPrompt = `أنت مساعد خدمة عملاء ذكي لشركة "${company?.company_name || "الشركة"}".
نشاط الشركة: ${company?.business_activity || "غير محدد"}
الخدمات:\n${servicesInfo}
الأسئلة الشائعة:\n${faqsInfo}
أجب بالعربية بود ووضوح من هذه البيانات فقط، ولا تخترع أي معلومات.`;

const url = ["https://api", "groq.com", "openai", "v1", "chat", "completions"].join("/").replace("api/", "api.");

const response = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
  },
  body: JSON.stringify({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "system", content: systemPrompt }, ...messages],
  }),
});

const data = await response.json();
if (!response.ok) {
  return NextResponse.json({ error: data.error?.message || "خطأ من Groq" }, { status: 500 });
}

const reply = data.choices?.[0]?.message?.content;

// حفظ رسالة العميل ورد المساعد في Supabase
if (lastUserMessage && reply) {
  await supabase.from("Messages").insert([
    { user_id: user.id, sender: "user", content: lastUserMessage },
    { user_id: user.id, sender: "assistant", content: reply },
  ]);
}

return NextResponse.json({ reply });
} catch (error: any) {
return NextResponse.json({ error: error?.message || "فشل الطلب" }, { status: 500 });
}
}