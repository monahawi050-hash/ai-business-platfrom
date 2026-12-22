import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: Request) {
try {
const supabase = await createClient();

// 1. التحقق من تسجيل الدخول
const {
  data: { user },
} = await supabase.auth.getUser();

if (!user) {
  return NextResponse.json(
    { error: "يجب تسجيل الدخول أولاً" },
    { status: 401 }
  );
}

// 2. التحقق من البيانات المرسلة
const { paymentId, subscriptionId } = await req.json();

if (!paymentId || !subscriptionId) {
  return NextResponse.json(
    { error: "بيانات الدفع غير مكتملة" },
    { status: 400 }
  );
}

// 3. التحقق من المفتاح السري لميسر
const secretKey = process.env.MOYASAR_SECRET_KEY;

if (!secretKey) {
  return NextResponse.json(
    { error: "مفتاح ميسر السري غير موجود" },
    { status: 500 }
  );
}

// 4. جلب الاشتراك المعلق
const { data: subscription, error } = await supabase
  .from("subscriptions")
  .select("id, user_id, plan_name, price, status")
  .eq("id", subscriptionId)
  .eq("user_id", user.id)
  .eq("status", "pending")
  .single();

if (error || !subscription) {
  return NextResponse.json(
    { error: "الاشتراك غير موجود أو غير معلق" },
    { status: 404 }
  );
}

// 5. التحقق من عملية الدفع عبر ميسر
const credentials = Buffer.from(secretKey + ":").toString("base64");
const apiEndpoint = ["https://", "api.moyasar.com/v1/payments/"].join("");
const paymentUrl = apiEndpoint + encodeURIComponent(paymentId);

const response = await fetch(paymentUrl, {
  headers: {
    Authorization: "Basic " + credentials,
    Accept: "application/json",
  },
  cache: "no-store",
});

const payment = await response.json();

if (!response.ok) {
  return NextResponse.json(
    { error: "تعذر التحقق من الدفع" },
    { status: 400 }
  );
}

// 6. مطابقة المبلغ والعملة والوصف
const expectedAmount = Math.round(Number(subscription.price) * 100);
const expectedDescription = "Subscription " + subscription.id;

if (
  payment.status !== "paid" ||
  Number(payment.amount) !== expectedAmount ||
  payment.currency !== "SAR" ||
  payment.description !== expectedDescription
) {
  return NextResponse.json(
    { error: "الدفع غير مكتمل أو بياناته غير مطابقة" },
    { status: 400 }
  );
}

// 7. تفعيل الاشتراك
const { error: updateError } = await supabase
  .from("subscriptions")
  .update({ status: "active" })
  .eq("id", subscription.id)
  .eq("user_id", user.id)
  .eq("status", "pending");

if (updateError) {
  return NextResponse.json(
    { error: "تعذر تحديث الاشتراك" },
    { status: 500 }
  );
}

return NextResponse.json({ success: true });
} catch {
return NextResponse.json(
{ error: "حدث خطأ أثناء التحقق من الدفع" },
{ status: 500 }
);
}
}