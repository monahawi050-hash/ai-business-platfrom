"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function SignupPage() {
const router = useRouter();

const [company, setCompany] = useState("");
const [activity, setActivity] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");

async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();
setLoading(true);
setMessage("");

try {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: "http://localhost:3000/login",
      data: {
        company_name: company,
        business_activity: activity,
        role: "company",
      },
},
  });

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new Error("لم يتم إنشاء الحساب");
  }

  if (data.session) {
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 15);

    const { error: profileError } = await supabase
      .from("Profiles")
      .insert({
        user_id: data.user.id,
        company_name: company,
        business_activity: activity,
        email: email,
        role: "company",
        subscription_status: "trial",
        trial_ends_at: trialEndsAt.toISOString(),
      });

    if (profileError) {
      throw profileError;
    }
 router.push("/dashboard");
    router.refresh();
  } else {
    setMessage(
      "تم إنشاء الحساب. افتحي بريدك الإلكتروني لتأكيد الحساب."
    );
  }
} catch (error) {
  setMessage(
    error instanceof Error
      ? error.message
      : "حدث خطأ أثناء إنشاء الحساب"
  );
} finally {
  setLoading(false);
}
}
return (
<main
dir="rtl"
style={{
minHeight: "100vh",
background: "#f4f6fb",
display: "flex",
justifyContent: "center",
alignItems: "center",
fontFamily: "Arial, sans-serif",
padding: "20px",
}}
>
<div
style={{
background: "white",
padding: "40px",
borderRadius: "18px",
width: "100%",
maxWidth: "430px",
boxShadow: "0 8px 30px #00000012",
}}
>
<h1 style={{ color: "#2456df", textAlign: "center" }}>
AI Business
</h1>
 <h2 style={{ textAlign: "center", color: "#172033" }}>
      إنشاء حساب جديد
    </h2>

    <p
      style={{
        textAlign: "center",
        color: "#16a36a",
        fontWeight: "bold",
      }}
    >
      ابدأ تجربتك المجانية لمدة 15 يوم
    </p>

    <form onSubmit={handleSignup}>
      <label style={{ color: "#172033", fontWeight: "bold" }}>
        اسم الشركة
      </label>

      <input
        type="text"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        placeholder="أدخل اسم الشركة"
        required
        style={inputStyle}
      />

      <label style={{ color: "#172033", fontWeight: "bold" }}>
        نشاط الشركة
      </label>
<input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="أدخل بريدك الإلكتروني"
        required
        style={inputStyle}
      />

      <label style={{ color: "#172033", fontWeight: "bold" }}>
        كلمة المرور
      </label>

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="أنشئ كلمة مرور"
        required
        minLength={6}
        style={inputStyle}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          padding: "14px",
          background: loading ? "#8299d9" : "#2456df",
          color: "white",
          border: "none",
          borderRadius: "9px",
          fontSize: "16px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب وبدء التجربة"}
      </button>
    </form>

    {message && (
      <p style={{ color: "#d33", textAlign: "center" }}>
        {message}
      </p>
    )}

    <p style={{ textAlign: "center", marginTop: "25px" }}>
      لديك حساب بالفعل؟{" "}
      <Link href="/login" style={{ color: "#2456df" }}>
        تسجيل الدخول
      </Link>
    </p>

    <p style={{ textAlign: "center" }}>
      <Link href="/" style={{ color: "#777" }}>
        العودة للرئيسية
      </Link>
    </p>
  </div>
</main>
);
}
const inputStyle: React.CSSProperties = {
width: "100%",
padding: "13px",
margin: "10px 0 20px",
border: "1px solid #ddd",
borderRadius: "8px",
boxSizing: "border-box",
color: "#172033",
background: "#fff",
};
