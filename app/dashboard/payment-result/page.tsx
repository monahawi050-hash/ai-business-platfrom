"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function PaymentResultContent() {
const searchParams = useSearchParams();
const router = useRouter();
const [statusMessage, setStatusMessage] = useState(
"جاري التحقق من عملية الدفع..."
);
const [isSuccess, setIsSuccess] = useState<boolean | null>(null);

useEffect(() => {
const paymentId = searchParams?.get("id");
const subscriptionId = searchParams?.get("subscriptionId");
const paymentStatus = searchParams?.get("status");

if (!paymentId || !subscriptionId) {
  setStatusMessage("بيانات الدفع غير مكتملة.");
  setIsSuccess(false);
  return;
}

if (paymentStatus && paymentStatus !== "paid") {
  setStatusMessage("لم تكتمل عملية الدفع بنجاح.");
  setIsSuccess(false);
  return;
}

async function verifyPayment() {
  try {
    const response = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, subscriptionId }),
    });

    const data = await response.json();

    if (response.ok && data?.success) {
      setStatusMessage("تم الدفع وتفعيل اشتراككِ بنجاح!");
      setIsSuccess(true);
    } else {
      setStatusMessage(data?.error || "تعذر تفعيل الاشتراك.");
      setIsSuccess(false);
    }
  } catch {
    setStatusMessage("حدث خطأ أثناء الاتصال بالخادم.");
    setIsSuccess(false);
  }
}

verifyPayment();
}, [searchParams]);

return (
<main dir="rtl" className="p-8 max-w-md mx-auto text-center">
<div className="border rounded-xl p-6 shadow-sm">
<h1 className="text-2xl font-bold mb-4">نتيجة الدفع</h1>
<p
className={"text-lg font-medium mb-6 " +(  isSuccess === true ? "text-green-600" : isSuccess === false ? "text-red-600" : "text-blue-600" )}
>
{statusMessage}
</p>

    <button
      onClick={() => router.push("/dashboard/subscription")}
      className="rounded-lg bg-blue-600 text-white px-6 py-3 w-full"
    >
      العودة إلى الاشتراكات
    </button>
  </div>
</main>
);
}

export default function PaymentResultPage() {
return (
<Suspense fallback={<p className="p-8 text-center">جاري التحميل...</p>}>
<PaymentResultContent />
</Suspense>
);
}