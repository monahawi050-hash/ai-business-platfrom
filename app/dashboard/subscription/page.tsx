"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { createClient } from "@/utils/supabase/client";

declare global {
interface Window {
Moyasar?: {
init: (config: {
element: string;
amount: number;
currency: string;
description: string;
publishable_api_key: string;
callback_url: string;
methods: string[];
supported_networks: string[];
language: string;
metadata: {
subscription_id: string;
user_id: string;
};
}) => void;
};
}
}

type Checkout = {
id: string;
plan: string;
price: number;
userId: string;
};

export default function SubscriptionPage() {
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");
const [checkout, setCheckout] = useState<Checkout | null>(null);
const [scriptReady, setScriptReady] = useState(false);

useEffect(() => {
const link = document.createElement("link");

link.rel = "stylesheet";
link.href =
  "https://cdn.jsdelivr.net/npm/moyasar-payment-form@2.3.4/dist/moyasar.css";
link.id = "moyasar-payment-css";

if (!document.getElementById(link.id)) {
  document.head.appendChild(link);
}

return () => {
  const existingLink = document.getElementById(link.id);
  if (existingLink) {
    existingLink.remove();
  }
};
}, []);

useEffect(() => {
if (!checkout || !scriptReady) return;

const publishableKey =
  process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;

if (!publishableKey) {
  setMessage("مفتاح ميسر العام غير موجود.");
  return;
}

if (!window.Moyasar) {
  setMessage("تعذر تحميل مكتبة ميسر.");
  return;
}

const container = document.querySelector(".mysr-form");

if (!container) {
  setMessage("تعذر العثور على نموذج الدفع.");
  return;
}

container.innerHTML = "";

try {
  window.Moyasar.init({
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
    supported_networks: ["mada", "visa", "mastercard"],
    language: "ar",
    metadata: {
      subscription_id: checkout.id,
      user_id: checkout.userId,
    },
  });

  setMessage("أكملي بيانات البطاقة في نموذج ميسر.");
} catch (error) {
  console.error("Moyasar error:", error);
  setMessage("حدث خطأ أثناء تشغيل نموذج الدفع.");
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
      price: price,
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
    price: price,
    userId: user.id,
  });
} catch (error) {
  console.error("Subscription error:", error);
  setMessage("حدث خطأ، حاولي مرة أخرى.");
} finally {
  setLoading(false);
}
}

return (
<main dir="rtl" className="p-8">
<Script
src="https://cdn.jsdelivr.net/npm/moyasar-payment-form@2.3.4/dist/moyasar.umd.min.js"
strategy="afterInteractive"
onReady={() => setScriptReady(true)}
onError={() => setMessage("تعذر تحميل مكتبة ميسر.")}
/>

  <h1 className="text-2xl font-bold mb-6">
    الاشتراكات والباقات
  </h1>

  <div className="grid gap-6 md:grid-cols-3">
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">
        التجربة المجانية
      </h2>
      <p className="my-4">15 يوم مجاناً</p>
      <p>الوصول إلى الأدوات الأساسية</p>

      <button
        disabled={loading}
        onClick={() =>
choosePlan("التجربة المجانية", 0)
        }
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
  </div>

  {message && (
    <p className="mt-6 font-bold">{message}</p>
  )}

  {checkout && (
    <div className="border rounded-xl p-6 mt-8">
      <h2 className="text-xl font-bold mb-4">
        الدفع ببطاقة بنكية
      </h2>

      <p className="mb-4">
        باقة {checkout.plan} — {checkout.price} ريال
      </p>

      <div className="mysr-form" />
    </div>
  )}
</main>
);
}