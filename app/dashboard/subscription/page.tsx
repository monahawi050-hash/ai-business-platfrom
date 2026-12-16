"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Subscription = {
id: string;
plan_name: string;
price: number;
status: string;
created_at: string;
};

export default function SubscriptionPage() {
const [loading, setLoading] = useState(false);
const [pageLoading, setPageLoading] = useState(true);
const [message, setMessage] = useState("");
const [currentPlan, setCurrentPlan] = useState<Subscription | null>(null);

useEffect(() => {
async function getSubscription() {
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

getSubscription();
}, []);

async function choosePlan(planName: string, price: number) {
setLoading(true);
setMessage("");

try {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    setMessage("يجب تسجيل الدخول أولاً");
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
    setMessage("حدث خطأ: " + error.message);
    return;
  }

  setCurrentPlan(data);
  setMessage("تم حفظ اختيار باقة " + planName + " بنجاح");
} catch {
  setMessage("حدث خطأ، حاولي مرة أخرى");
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

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    setMessage("يجب تسجيل الدخول أولاً");
    return;
  }

  const { error } = await supabase
    .from("subscriptions")
    .update({ status: "cancelled" })
    .eq("id", currentPlan.id)
    .eq("user_id", user.id);

  if (error) {
    setMessage("تعذر إلغاء الاشتراك: " + error.message);
    return;
  }

  setCurrentPlan({
    ...currentPlan,
    status: "cancelled",
  });

  setMessage("تم إلغاء الاشتراك بنجاح");
} catch {
  setMessage("حدث خطأ أثناء إلغاء الاشتراك");
} finally {
  setLoading(false);
}
}

return (
<main dir="rtl" className="p-8">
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
        <p>السعر: {currentPlan.price} ريال شهرياً</p>
        <p>الحالة: {currentPlan.status}</p>

        {currentPlan.status !== "cancelled" && (
          <button
            disabled={loading}
            onClick={cancelSubscription}
            className="mt-4 rounded-lg bg-red-600 text-white p-3 w-full disabled:opacity-50"
          >
            {loading ? "جاري التنفيذ..." : "إلغاء الاشتراك"}
          </button>
        )}
      </>
    ) : (
      <p>لم يتم اختيار باقة بعد.</p>
    )}
  </div>

  <div className="grid gap-6 md:grid-cols-3">
    <div className="border rounded-xl p-6">
      <h2 className="text-xl font-bold">التجربة المجانية</h2>
      <p className="my-4">15 يوم مجاناً</p>
      <p>الوصول إلى الأدوات الأساسية</p>
      <button
        disabled={loading}
        onClick={() => choosePlan("التجربة المجانية", 0)}
        className="mt-4 rounded-lg bg-blue-600 text-white p-3 w-full disabled:opacity-50"
      >اختيار الباقة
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
</main>
);
}