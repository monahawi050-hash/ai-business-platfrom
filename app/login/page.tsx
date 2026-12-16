"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");
const [resetLoading, setResetLoading] = useState(false);

const router = useRouter();
const supabase = createClient();

async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();
setLoading(true);
setMessage("");

try {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  router.push("/dashboard");
  router.refresh();
} catch {
  setMessage("تعذر تسجيل الدخول. تأكدي من البريد وكلمة المرور.");
} finally {
  setLoading(false);
}
}

async function handleResetPassword() {
if (!email.trim()) {
setMessage("اكتبي بريدك الإلكتروني أولاً.");
return;
}

setResetLoading(true);
setMessage("");

try {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login`,
  });

  if (error) throw error;

  setMessage("تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.");
} catch {
  setMessage("تعذر إرسال رابط الاستعادة. تأكدي من البريد وحاولي لاحقاً.");
} finally {
  setResetLoading(false);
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
maxWidth: "420px",
boxShadow: "0 8px 30px #00000012",
}}
>
<h1 style={{ color: "#2456df", textAlign: "center" }}>
AI Business
</h1>

    <h2 style={{ textAlign: "center", color: "#172033" }}>
      تسجيل الدخول
    </h2>

    <p style={{ textAlign: "center", color: "#777" }}>
      أهلاً بك في منصة الذكاء الاصطناعي للأعمال
    </p>

    <form onSubmit={handleLogin}>
      <label style={{ color: "#172033", fontWeight: "bold" }}>
        البريد الإلكتروني
      </label>

      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="أدخل بريدك الإلكتروني"
        required
        style={{
          width: "100%",
          padding: "13px",
          margin: "10px 0 20px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          boxSizing: "border-box",
          color: "#172033",
          background: "#ffffff",
        }}
      />

      <label style={{ color: "#172033", fontWeight: "bold" }}>
        كلمة المرور
      </label>

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="أدخل كلمة المرور"
        required
        style={{
          width: "100%",
          padding: "13px",
          margin: "10px 0 8px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          boxSizing: "border-box",
          color: "#172033",
          background: "#ffffff",
        }}
      />

      <p style={{ textAlign: "left", margin: "5px 0 20px" }}>
        <button
          type="button"
          onClick={handleResetPassword}
          disabled={resetLoading}
          style={{
            background: "none",
            border: "none",
            color: "#2456df",
            cursor: "pointer",
          }}
        >
          {resetLoading ? "جارٍ الإرسال..." : "نسيت كلمة المرور؟"}
        </button>
      </p>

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
        {loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
        </button>
    </form>

    {message && (
      <p style={{ color: "#2456df", textAlign: "center" }}>
        {message}
      </p>
    )}

    <p style={{ textAlign: "center", marginTop: "25px" }}>
      ليس لديك حساب؟{" "}
      <Link href="/signup" style={{ color: "#2456df" }}>
        إنشاء حساب جديد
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