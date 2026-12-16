import Link from "next/link";

const plans = [
{
name: "التجربة المجانية",
price: "مجاناً",
period: "لمدة 15 يوم",
description: "جرّب خدمات المنصة واكتشف إمكانياتها",
features: [
"تجربة خدمات المنصة",
"الوصول إلى الأدوات الأساسية",
"مجاناً خلال التجربة",
],
button: "ابدأ تجربتك المجانية",
color: "#16a36a",
},
{
name: "Starter",
price: "99",
period: "ر.س / شهرياً",
description: "للأعمال الناشئة",
features: [
"أدوات الذكاء الاصطناعي الأساسية",
"إدارة المهام",
"تقارير بسيطة",
],
button: "اشترك الآن",
color: "#e65c70",
},
{
name: "Pro",
price: "249",
period: "ر.س / شهرياً",
description: "للأعمال المتطورة",
features: [
"أدوات ذكاء اصطناعي متقدمة",
"تحليل البيانات",
"تقارير متقدمة",
],
button: "اشترك الآن",
color: "#20b8d0",
},
{
name: "Business",
price: "499",
period: "ر.س / شهرياً",
description: "للشركات والفرق",
features: [
"جميع الأدوات",
"إدارة فريق العمل",
"تحليلات متقدمة",
],
button: "اشترك الآن",
color: "#222b3a",
},
];

export default function HomePage() {
return (
<main dir="rtl" style={{
minHeight: "100vh",
background: "#f8f7f2",
fontFamily: "Arial, sans-serif",
color: "#172033"
}}>
  <nav style={{
    padding: "22px 7%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "white"
  }}>
    <h2 style={{color: "#2456df"}}>AI Business</h2>
    <div style={{display:"flex", gap: "22px"}}>
      <a href="#plans">الباقات</a>
      <a href="#about">عن المنصة</a>
      <Link href="/login">تسجيل الدخول</Link>
    </div>
  </nav>

  <section style={{
    background: "linear-gradient(120deg,#1745c7,#3979ec)",
    color: "white",
    textAlign: "center",
    padding: "85px 20px 130px"
  }}>
    <p style={{fontSize:"15px"}}>منصة الذكاء الاصطناعي للأعمال</p>
    <h1 style={{
      fontSize:"clamp(30px,5vw,52px)",
      margin:"20px 0"
    }}>
      الحل الأفضل لأعمالك<br/> بأفضل الأسعار
    </h1>
    <p style={{fontSize:"18px",lineHeight:"2"}}>
      طوّر أعمال شركتك باستخدام أدوات الذكاء الاصطناعي
    </p>
    <a href="#plans" style={{
      display:"inline-block",
      background:"white",
      color:"#2456df",
      padding:"14px 30px",
      borderRadius:"10px",
      textDecoration:"none",
      fontWeight:"bold",
      marginTop:"20px"
    }}>
      اكتشف الباقات
    </a>
  </section>

  <section id="plans" style={{
    padding:"0 5% 70px",
    marginTop:"-65px"
  }}>
    <h2 style={{textAlign:"center",marginBottom:"35px"}}>
      اختر الباقة المناسبة لك
    </h2>

    <div style={{
      display:"grid",
      gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",
      gap:"18px",
      maxWidth:"1200px",
      margin:"auto"
    }}>
      {plans.map((plan) => (
        <div key={plan.name} style={{
          background:"white",
          borderRadius:"16px",
          padding:"28px 22px",
          boxShadow:"0 8px 30px #00000012",
          borderTop:`6px solid ${plan.color}`
        }}>
          <h3>{plan.name}</h3>
          <h2 style={{
            fontSize:"32px",
            color:plan.color,
            margin:"18px 0 5px"
          }}>
            {plan.price}
          </h2>
          <p style={{color:"#777"}}>{plan.period}</p>
          <p>{plan.description}</p>

          <hr style={{border:"0",borderTop:"1px solid #eee",margin:"20px 0"}}/>

          {plan.features.map((feature) => (
            <p key={feature} style={{lineHeight:"2"}}>
              ✓ {feature}
            </p>
          ))}

          <Link href="/login" style={{
            display:"block",
            textAlign:"center",
            background:plan.color,
            color:"white",
            padding:"13px",
            borderRadius:"9px",
            textDecoration:"none",
            marginTop:"24px"
          }}>
            {plan.button}
          </Link>
        </div>
      ))}
    </div>
  </section>

  <section id="about" style={{
    background:"#172033",
    color:"white",
    textAlign:"center",
    padding:"65px 20px"
  }}>
    <h2>ارتقِ بأعمالك مع الذكاء الاصطناعي</h2>
    <p>حلول ذكية تساعد الشركات على تطوير أعمالها</p>
  </section>

  <footer style={{
    textAlign:"center",
    padding:"25px",
    color:"#777"
  }}>
    © 2026 AI Business - جميع الحقوق محفوظة
  </footer>

</main>
);
}