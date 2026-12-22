"use client";

import { useEffect, useState } from "react";

export default function PaymentResultPage() {
const [message, setMessage] = useState("جارٍ التحقق من عملية الدفع...");
const [success, setSuccess] = useState(false);

useEffect(() => {
async function verifyPayment() {
const params = new URLSearchParams(window.location.search);
const paymentId = params.get("id");
const subscriptionId = params.get("subscriptionId");

  if (!paymentId || !subscriptionId) {
    setMessage("تعذر العثور على بيانات عملية الدفع.");
    return;
  }

  try {
    const response = await fetch("/api/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        paymentId,
        subscriptionId,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      setMessage(result.error || "لم يتم تأكيد الدفع.");
      return;
    }

    setSuccess(true);
    setMessage("تم الدفع بنجاح وتفعيل اشتراكك!");
  } catch {
    setMessage("حدث خطأ أثناء التحقق من الدفع.");
  }
}

verifyPayment();
}, []);

return (
<main dir="rtl" className="min-h-screen flex items-center justify-center p-6">
<div className="border rounded-xl p-8 text-center max-w-md w-full">
<h1 className="text-2xl font-bold mb-4">
نتيجة الدفع
</h1>

    <p className={success ? "text-green-600" : ""}>
      {message}
    </p>

    <a
      href="/dashboard/subscription"
      className="inline-block mt-6 rounded-lg bg-blue-600 text-white p-3"
    >
      العودة إلى الاشتراكات
    </a>
  </div>
</main>
);
}