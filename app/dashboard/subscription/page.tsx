"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import "moyasar-payment-form/dist/moyasar.css";

type Checkout = {
id: string;
plan: string;
price: number;
};

type ActiveSubscription = {
id: string;
plan_name: string;
status: string;
};

export default function SubscriptionPage() {
const [loading, setLoading] = useState(false);
const [fetchingSub, setFetchingSub] = useState(true);
const [message, setMessage] = useState("");
const [checkout, setCheckout] = useState<Checkout | null>(null);
const [currentSub, setCurrentSub] = useState<ActiveSubscription | null>(null);

useEffect(() => {
async function loadCurrentSubscription() {
try {
const supabase = createClient();
const {
data: { user },
} = await supabase.auth.getUser();

    if (!user) {
      setFetchingSub(false);
      return;
    }

    const { data } = await supabase
      .from("subscriptions")
      .select("id, plan_name, status")
      .eq("user_id", user.id)
      .in("status", ["active", "trial"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setCurrentSub(data);
    }
  } catch {
    // تجاهل الخطأ الصامت عند الجلب
  } finally {
    setFetchingSub(false);
  }
}

loadCurrentSubscription();
}, []);

useEffect(() => {
if (!checkout) return;

const publishableKey = process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY;

if (!publishableKey) {
  setMessage("مفتاح ميسر العام غير موجود.");
  return;
}

async function loadForm() {
  try {
    // @ts-ignore
    await import("moyasar-payment-form");

    const container = document.querySelector(".mysr-form");
    if (container) {
      container.innerHTML = "";
    }

    const moyasar = (window as any).Moyasar;
    if (!moyasar) {
      setMessage("تعذر تحميل نموذج ميسر.");
      return;
    }

    moyasar.init({
      element: ".mysr-form",
      amount: checkout!.price * 100,
      currency: "SAR",
      description: "Subscription " + checkout!.id,
      publishable_api_key: publishableKey,
      callback_url:
        window.location.origin +
        "/dashboard/payment-result?subscriptionId=" +
        checkout!.id,
      methods: ["creditcard"],
    });
  } catch (err: any) {
    setMessage("خطأ ميسر: " + (err?.message || "تعذر التشغيل"));
  }
}

loadForm();
}, [checkout]);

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
    .select("id, plan_name, status")
    .single();

  if (error) {
    setMessage("تعذر حفظ الاشتراك: " + error.message);
    return;
  }

  if (price === 0) {
    setCurrentSub({
      id: data.id,
      plan_name: data.plan_name,
      status: data.status,
    });
    setMessage("تم تفعيل التجربة المجانية بنجاح.");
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

const isCurrentPlan = (name: string) => currentSub?.plan_name === name;

return (
<main dir="rtl" className="p-8">
<h1 className="text-2xl font-bold mb-6">الاشتراكات والباقات</h1>

  {!fetchingSub && currentSub && (
    <div className="mb-8 rounded-xl border border-green-300 bg-green-50 p-4 text-green-900">
      <p className="font-bold">
        باقتكِ الحالية: {currentSub.plan_name} (
        {currentSub.status === "active" ? "نشطة" : "تجربة مجانية"})
      </p>
    </div>
  )}

  <div className="grid gap-6 md:grid-cols-3">
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">التجربة المجانية</h2>
<p className="my-4">15 يوم مجاناً</p>
      <p>الوصول إلى الأدوات الأساسية</p>
      <button
        disabled={loading || isCurrentPlan("التجربة المجانية") || Boolean(currentSub)}
        onClick={() => choosePlan("التجربة المجانية", 0)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        {isCurrentPlan("التجربة المجانية") ? "باقتكِ الحالية" : "اختيار الباقة"}
      </button>
    </div>

    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">Starter</h2>
      <p className="my-4">99 ريال / شهرياً</p>
      <p>الخدمات الأساسية</p>
      <button
        disabled={loading || isCurrentPlan("Starter")}
        onClick={() => choosePlan("Starter", 99)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        {isCurrentPlan("Starter") ? "باقتكِ الحالية" : "اختيار الباقة"}
      </button>
    </div>

    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">Pro</h2>
      <p className="my-4">249 ريال / شهرياً</p>
      <p>مزايا وخدمات متقدمة</p>
      <button
        disabled={loading || isCurrentPlan("Pro")}
        onClick={() => choosePlan("Pro", 249)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >
        {isCurrentPlan("Pro") ? "باقتكِ الحالية" : "اختيار الباقة"}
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