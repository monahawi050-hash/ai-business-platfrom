import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
export async function POST(req: Request) {
try {
const supabase = await createClient();
const {
  data: { user },
} = await supabase.auth.getUser();

if (!user) {
  return NextResponse.json(
    { error: "يجب تسجيل الدخول أولاً" },
    { status: 401 }
  );
}

const { paymentId, subscriptionId } = await req.json();

if (!paymentId || !subscriptionId) {
  return NextResponse.json(
    { error: "بيانات الدفع ناقصة" },
    { status: 400 }
  );
}

const secretKey = process.env.MOYASAR_SECRET_KEY;

if (!secretKey) {
  return NextResponse.json(
    { error: "مفتاح ميسر غير موجود" },
    { status: 500 }
  );
}

const { data: subscription, error: subscriptionError } =
  await supabase
    .from("subscriptions")
    .select("*")
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .single();

if (subscriptionError || !subscription) {
  return NextResponse.json(
    { error: "الاشتراك غير موجود" },
    { status: 404 }
  );
}

const response = await fetch(
  `https://api.moyasar.com/v1/payments/${paymentId}`,
  {
    headers: {
      Authorization:
        "Basic " + Buffer.from(secretKey + ":").toString("base64"),
    },
    cache: "no-store",
  }
);

const payment = await response.json();

if (!response.ok) {
  return NextResponse.json(
    { error: "تعذر التحقق من الدفع لدى ميسر" },
    { status: 400 }
  );
}

if (
  payment.status !== "paid" ||
  payment.currency !== "SAR" ||
  payment.amount !== Math.round(Number(subscription.price) * 100) ||
  payment.metadata?.subscription_id !== subscription.id ||
  payment.metadata?.user_id !== user.id
) {
  return NextResponse.json(
    { error: "بيانات الدفع غير متطابقة أو لم يكتمل الدفع" },
    { status: 400 }
  );
}

const { error: updateError } = await supabase
  .from("subscriptions")
  .update({ status: "active" })
  .eq("id", subscription.id)
  .eq("user_id", user.id);

if (updateError) {
  return NextResponse.json(
    { error: "تعذر تحديث الاشتراك" },
    { status: 500 }
  );
}

return NextResponse.json({ success: true });
} catch (error) {
console.error("Payment verification error:", error);
return NextResponse.json(
  { error: "حدث خطأ أثناء التحقق من الدفع" },
  { status: 500 }
);
}
}