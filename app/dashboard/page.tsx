"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Company = {
company_name: string | null;
email: string | null;
subscription_status: string | null;
trial_ends_at: string | null;
business_activity: string | null;
};

export default function DashboardPage() {
const router = useRouter();

const [company, setCompany] = useState<Company | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

async function handleLogout() {
const supabase = createClient();
const { error } = await supabase.auth.signOut();

if (error) {
  setError("تعذر تسجيل الخروج، حاولي مرة أخرى");
  return;
}

router.push("/login");
router.refresh();
}

useEffect(() => {
async function getCompanyData() {
const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    setError("يرجى تسجيل الدخول أولاً");
    setLoading(false);
    return;
  }

  const { data, error: profileError } = await supabase
    .from("Profiles")
    .select(
      "company_name, email, subscription_status, trial_ends_at, business_activity"
    )
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) {
    setError("تعذر تحميل بيانات الشركة");
  } else if (!data) {
    setError("لم يتم العثور على بيانات الشركة");
  } else {
    setCompany(data);
  }

  setLoading(false);
}

getCompanyData();
}, []);

const trialEnd = company?.trial_ends_at
? new Date(company.trial_ends_at)
: null;

const remainingDays = trialEnd
? Math.max(
0,
Math.ceil(
(trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
)
)
: 0;

return (
<main dir="rtl" className="min-h-screen bg-gray-50 p-6">
<div className="mx-auto max-w-6xl">

    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          لوحة التحكم
        </h1>
        <p className="text-gray-600">
          مرحباً بك في منصة AI Business
        </p>
      </div>

      <button
        onClick={handleLogout}
        className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
      >
        تسجيل الخروج
      </button>
    </div>

    {loading ? (
      <p className="text-gray-700">جاري تحميل البيانات...</p>
    ) : error ? (
      <div className="rounded-xl bg-red-50 p-5 text-red-700">
        {error}
      </div>
    ) : company ? (
      <>
        <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            بيانات الشركة
          </h2>

          <p className="mb-2 text-gray-700">
            اسم الشركة: {company.company_name || "غير محدد"}
          </p>

          <p className="mb-2 text-gray-700">
            البريد الإلكتروني: {company.email || "غير محدد"}
          </p>

          <p className="text-gray-700">
            نشاط الشركة: {company.business_activity || "غير محدد"}
          </p>
        </div>

        <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-bold text-gray-900">
            الاشتراك
          </h2>

          <p className="mb-2 text-gray-700">
            حالة الاشتراك:{" "}
            {company.subscription_status === "trial"
              ? "تجربة مجانية"
              : company.subscription_status || "غير محدد"}
          </p>

          <p className="text-gray-700">
            {company.subscription_status === "trial"
              ? remainingDays > 0
                ? `متبقي ${remainingDays} يوم على انتهاء التجربة`
                : "انتهت الفترة التجريبية"
              : "يمكنك متابعة تفاصيل اشتراكك هنا"}
          </p>
        </div>

        <h2 className="mb-4 text-xl font-bold text-gray-900">
          خدمات المنصة
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/chatbot"
            className="rounded-2xl border bg-white p-6 shadow-sm hover:bg-blue-50"
          >
            <h3 className="mb-2 text-lg font-bold text-gray-900">
              الشات بوت الذكي 🤖
            </h3>
            <p className="text-gray-600">
              إدارة محادثات العملاء بالذكاء الاصطناعي
            </p>
          </Link>

          <Link
            href="/dashboard/services"
            className="rounded-2xl border bg-white p-6 shadow-sm hover:bg-blue-50"
          >
            <h3 className="mb-2 text-lg font-bold text-gray-900">
              إدارة الخدمات
            </h3>
            <p className="text-gray-600">
              إضافة وتعديل خدمات شركتك وأسعارها
            </p>
          </Link>

          <Link
            href="/dashboard/faqs"
            className="rounded-2xl border bg-white p-6 shadow-sm hover:bg-blue-50"
          >
            <h3 className="mb-2 text-lg font-bold text-gray-900">
              الأسئلة الشائعة
            </h3>
            <p className="text-gray-600">
              إدارة أسئلة العملاء وإجاباتها
            </p>
          </Link>
        </div>
      </>
    ) : null}
  </div>
</main>
);
}