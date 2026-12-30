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

const body = await req.json();
const paymentId = body?.paymentId;
const subscriptionId = body?.subscriptionId;

if (!paymentId || !subscriptionId) {
  return NextResponse.json(
    { error: "بيانات الدفع غير مكتملة" },
    { status: 400 }
  );
}

const secretKey = process.env.MOYASAR_SECRET_KEY;

if (!secretKey) {
  return NextResponse.json(
    { error: "مفتاح ميسر السري غير موجود" },
    { status: 500 }
  );
}

const { data: subscription, error: subscriptionError } = await supabase
  .from("subscriptions")
  .select("id, user_id, plan_name, price, status")
  .eq("id", subscriptionId)
  .eq("user_id", user.id)
  .single();

if (subscriptionError || !subscription) {
  return NextResponse.json(
    { error: "تعذر العثور على الاشتراك" },
    { status: 404 }
  );
}

// إذا كان الاشتراك مفعلاً مسبقاً نعيد نجاحاً مباشرة
if (subscription.status === "active") {
  return NextResponse.json({
    success: true,
    message: "الاشتراك مفعل بالفعل",
  });
}

const credentials = Buffer.from(secretKey + ":").toString("base64");
const domain = "api.moyasar" + ".com";
const paymentUrl = "https://" + domain + "/v1/payments/" + encodeURIComponent(paymentId);

const paymentResponse = await fetch(paymentUrl, {
  headers: {
    Authorization: "Basic " + credentials,
    Accept: "application/json",
  },
  cache: "no-store",
});

const payment = await paymentResponse.json();

if (!paymentResponse.ok) {
  return NextResponse.json(
    { error: payment?.message || "تعذر التحقق من الدفع لدى ميسر" },
    { status: 400 }
  );
}

const expectedAmount = Math.round(Number(subscription.price) * 100);

if (
  payment?.status !== "paid" ||
  Number(payment?.amount) !== expectedAmount ||
  payment?.currency !== "SAR"
) {
  return NextResponse.json(
    {
      error:
        "بيانات الدفع غير مطابقة (الحالة: " +
        (payment?.status || "غير معروفة") +
        ")",
    },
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
    { error: "تعذر تحديث حالة الاشتراك: " + updateError.message },
    { status: 500 }
  );
}

return NextResponse.json({
  success: true,
  message: "تم الدفع وتفعيل اشتراككِ بنجاح!",
});
} catch (err: any) {
return NextResponse.json(
{ error: "خطأ في السيرفر: " + (err?.message || "حدث خطأ غير متوقع") },
{ status: 500 }
);
}
}