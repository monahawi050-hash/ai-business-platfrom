"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { createClient } from "@/utils/supabase/client";

type Subscription = {
id: string;
plan_name: string;
price: number;
status: string;
created_at: string;
};

type Checkout = {
id: string;
plan: string;
price: number;
userId: string;
};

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
metadata: Record<string, string>;
}) => void;
};
}
}

export default function SubscriptionPage() {
const [loading, setLoading] = useState(false);
const [pageLoading, setPageLoading] = useState(true);
const [message, setMessage] = useState("");
const [currentPlan, setCurrentPlan] =
useState<Subscription | null>(null);
const [checkout, setCheckout] = useState<Checkout | null>(null);
const [scriptReady, setScriptReady] = useState(false);

useEffect(() => {
async function loadSubscription() {
const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setPageLoading(false);
    return;
  }

  const { data, error } = await supabase
    .from("subscriptions")
    .select("id, plan_name, price, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    setMessage("تعذر تحميل الاشتراك: " + error.message);
  } else {
    setCurrentPlan(data);
  }

  setPageLoading(false);
}

loadSubscription();
}, []);

useEffect(() => {
if (!checkout  ||scriptReady  || window.Moyasar) {
return;
}

const publishableKey =
  process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;

if (!publishableKey) {
  setMessage("مفتاح ميسر العام غير موجود.");
  return;
}

const container = document.querySelector(".mysr-form");

if (!container) {
  setMessage("تعذر تجهيز نموذج الدفع.");
  return;
}

container.innerHTML = "";

(window as any).Moyasar?.init({
  element: ".mysr-form",
  amount: checkout.price * 100,
  currency: "SAR",
  description: "Subscription" + checkout.id,
  publishable_api_key: publishableKey,
  callback_url:
    window.location.origin + "/dashboard/payment-result?subscriptionId="+ checkout.id,
  methods: ["creditcard"],
  supported_networks: ["mada", "visa", "mastercard"],
  language: "ar",
  metadata: {
    subscription_id: checkout.id,
    user_id: checkout.userId,
  },
});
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
    .select("id, plan_name, price, status, created_at")
    .single();

  if (error) {
    setMessage("تعذر حفظ الاشتراك: " + error.message);
    return;
  }

  if (price === 0) {
    setCurrentPlan(data);
    setMessage("تم اختيار التجربة المجانية.");
    return;
  }

  setCheckout({
    id: data.id,
    plan: planName,
    price,
    userId: user.id,
  });

  setMessage("أكملي الدفع من نموذج ميسر.");
} catch {
  setMessage("حدث خطأ، حاولي مرة أخرى.");
} finally {
  setLoading(false);
}
}

async function cancelSubscription() {
if (!currentPlan || loading) return;

const confirmed = window.confirm("هل تريدين إلغاء الاشتراك؟");

if (!confirmed) return;

setLoading(true);
setMessage("");

try {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setMessage("يجب تسجيل الدخول أولاً.");
    return;
  }

  const { error } = await supabase
    .from("subscriptions")
    .update({ status: "cancelled" })
    .
eq("id", currentPlan.id)
    .eq("user_id", user.id);

  if (error) {
    setMessage("تعذر إلغاء الاشتراك: " + error.message);
    return;
  }

  setCurrentPlan({
    ...currentPlan,
    status: "cancelled",
  });

  setMessage("تم إلغاء الاشتراك.");
} catch {
  setMessage("حدث خطأ أثناء إلغاء الاشتراك.");
} finally {
  setLoading(false);
}
}

return (
<main dir="rtl" className="p-8">
<Script
src="https://cdn.jsdelivr.net/npm/moyasar-payment-form@2.3.4/dist/moyasar.umd.min.js"
strategy="afterInteractive"
onLoad={() => setScriptReady(true)}
onError={() => setMessage("تعذر تحميل نموذج ميسر.")}
/>

  <link
    rel="stylesheet"
    href="https://cdn.jsdelivr.net/npm/moyasar-payment-form@2.3.4/dist/moyasar.css"
  />

  <h1 className="text-2xl font-bold mb-6">
    الاشتراكات والباقات
  </h1>

  <div className="border rounded-xl p-5 mb-6">
    <h2 className="text-lg font-bold mb-3">
      باقتك الحالية
    </h2>

    {pageLoading ? (
      <p>جاري تحميل الاشتراك...</p>
    ) : currentPlan ? (
      <>
        <p>الباقة: {currentPlan.plan_name}</p>
        <p>السعر: {currentPlan.price} ريال</p>
        <p>الحالة: {currentPlan.status}</p>

        {currentPlan.status !== "cancelled" && (
          <button
            disabled={loading}
            onClick={cancelSubscription}
            className="mt-4 rounded-lg bg-red-600 text-white p-3 w-full disabled:opacity-50"
          >
            إلغاء الاشتراك
          </button>
        )}
      </>
    ) : (
      <p>لم يتم اختيار باقة بعد.</p>
    )}
  </div>

  <div className="grid gap-6 md:grid-cols-3">
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">
        التجربة المجانية
      </h2>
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
  </div>

  {message && (
    <p className="mt-6 font-bold">{message}</p>
  )}

  {checkout && (
    <div className="border rounded-xl p-6 mt-8">
      <h2 className="text-xl font-bold mb-4">
        الدفع بالبطاقة البنكية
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