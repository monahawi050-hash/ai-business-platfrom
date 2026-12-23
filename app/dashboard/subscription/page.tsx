"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { createClient } from "@/utils/supabase/client";

type Checkout = {
id: string;
plan: string;
price: number;
};

export default function SubscriptionPage() {
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");
const [checkout, setCheckout] = useState<Checkout | null>(null);
const [scriptReady, setScriptReady] = useState(false);

useEffect(() => {
if (!checkout   ||scriptReady  || (window as any).Moyasar) return;

const publishableKey = process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;

if (!publishableKey) {
  setMessage("مفتاح ميسر العام غير موجود.");
  return;
}

const container = document.querySelector(".mysr-form");
if (container) {
  container.innerHTML = "";
}

try {
  (window as any).Moyasar.init({
    element: ".mysr-form",
    amount: checkout.price * 100,
    currency: "SAR",
    description: "Subscription " + checkout.id,
    publishable_api_key: publishableKey,
    callback_url:
      window.location.origin +
      "/dashboard/payment-result?subscriptionId=" +
      checkout.id,
    methods: ["creditcard"],
  });
} catch (err: any) {
  setMessage("خطأ ميسر: " + (err?.message || "تعذر التشغيل"));
}
}, [checkout, scriptReady]);

async function choosePlan(planName: string, price: number) {
if (loading) return;

setLoading(true);
setMessage("");
setCheckout(null);

try {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    setMessage("يجب تسجيل الدخول أولاً.");
    return;
  }

  const { data, error } = await supabase
    .from("subscriptions")
    .insert({
      user_id: user.id,
      plan_name: planName,
      price,
      status: price === 0 ? "trial" : "pending",
    })
    .select("id")
    .single();

  if (error) {
    setMessage("تعذر حفظ الاشتراك: " + error.message);
    return;
  }

  if (price === 0) {
    setMessage("تم اختيار التجربة المجانية بنجاح.");
    return;
  }

  setCheckout({
    id: data.id,
    plan: planName,
    price,
  });

  setMessage("أكملي بيانات البطاقة في نموذج ميسر.");
} catch {
  setMessage("حدث خطأ، حاولي مرة أخرى.");
} finally {
  setLoading(false);
}
}

return (
<main dir="rtl" className="p-8">
<link
rel="stylesheet"
href="https://moyasar.com"
/>
<Script
src="https://moyasar.com"
strategy="afterInteractive"
onLoad={() => setScriptReady(true)}
onReady={() => setScriptReady(true)}
onError={() => setMessage("تعذر تحميل مكتبة ميسر.")}
/>

  <h1 className="text-2xl font-bold mb-6">الاشتراكات والباقات</h1>

  <div className="grid gap-6 md:grid-cols-3">
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">التجربة المجانية</h2>
      <p className="my-4">15 يوم مجاناً</p>
      <p>الوصول إلى الأدوات الأساسية</p>
      <button
        disabled={loading}
        onClick={() => choosePlan("التجربة المجانية", 0)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        اختيار الباقة
      </button>
    </div>

    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">Starter</h2>
      <p className="my-4">99 ريال / شهرياً</p>
      <p>الخدمات الأساسية</p>
      <button
        disabled={loading}
        onClick={() => choosePlan("Starter", 99)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        اختيار الباقة
      </button>
    </div>

    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">Pro</h2>
      <p className="my-4">249 ريال / شهرياً</p>
      <p>مزايا وخدمات متقدمة</p>
      <button
        disabled={loading}
        onClick={() => choosePlan("Pro", 249)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        اختيار الباقة
         </button>
    </div>
      <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">Pro</h2>
      <p className="my-4">249 ريال / شهرياً</p>
      <p>مزايا وخدمات متقدمة</p>
      <button
        disabled={loading}
        onClick={() => choosePlan("Pro", 249)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        اختيار الباقة
      </button>
    </div>
  </div>

  {message && <p className="mt-6 font-bold">{message}</p>}

  {checkout && (
    <div className="border rounded-xl p-6 mt-8">
      <h2 className="text-xl font-bold mb-4">الدفع ببطاقة بنكية</h2>
      <p className="mb-4">
        باقة {checkout.plan} — {checkout.price} ريال
      </p>
      <div className="mysr-form" />
    </div>
  )}
</main>
);
}