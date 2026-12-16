"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Service = {
id: number;
service_name: string;
description: string | null;
price: number | null;
};

export default function ServicesPage() {
const [services, setServices] = useState<Service[]>([]);
const [name, setName] = useState("");
const [description, setDescription] = useState("");
const [price, setPrice] = useState("");
const [loading, setLoading] = useState(true);
const [userId, setUserId] = useState("");

const supabase = createClient();

async function loadServices() {
const { data: { user } } = await supabase.auth.getUser();

if (!user) {
  setLoading(false);
  return;
}

setUserId(user.id);

const { data, error } = await supabase
  .from("Services")
  .select("id, service_name, description, price")
  .eq("user_id", user.id)
  .order("id", { ascending: false });

if (error) {
  alert("حدث خطأ أثناء تحميل الخدمات: " + error.message);
} else {
  setServices(data || []);
}

setLoading(false);
}

useEffect(() => {
loadServices();
}, []);

async function addService(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();

if (!userId) {
  alert("يجب تسجيل الدخول أولاً");
  return;
}

const { error } = await supabase.from("Services").insert({
  user_id: userId,
  service_name: name,
  description: description,
  price: price === "" ? null : Number(price),
});

if (error) {
  alert("تعذر إضافة الخدمة: " + error.message);
  return;
}

setName("");
setDescription("");
setPrice("");

await loadServices();
alert("تمت إضافة الخدمة بنجاح");
}

async function deleteService(id: number) {
if (!confirm("هل أنت متأكد من حذف الخدمة؟")) return;

const { error } = await supabase
  .from("Services")
  .delete()
  .eq("id", id)
  .eq("user_id", userId);

if (error) {
  alert("تعذر حذف الخدمة: " + error.message);
  return;
}

await loadServices();
}

async function editService(service: Service) {
const newName = prompt("اسم الخدمة:", service.service_name);
if (newName === null || !newName.trim()) return;

const newDescription = prompt(
  "وصف الخدمة:",
  service.description || ""
);
if (newDescription === null) return;

const newPrice = prompt(
  "سعر الخدمة:",
  service.price?.toString() || ""
);
if (newPrice === null) return;

if (newPrice.trim() !== "" && !Number.isFinite(Number(newPrice))) {
  alert("أدخلي سعرًا صحيحًا");
  return;
}

const { error } = await supabase
  .from("Services")
  .update({
    service_name: newName.trim(),
    description: newDescription,
    price: newPrice.trim() === "" ? null : Number(newPrice),
  })
  .eq("id", service.id)
  .eq("user_id", userId);

if (error) {
  alert("تعذر تعديل الخدمة: " + error.message);
  return;
}

await loadServices();
alert("تم تعديل الخدمة بنجاح");
}

return (
<main dir="rtl" className="min-h-screen bg-gray-50 p-6 text-gray-900">
<div className="mx-auto max-w-4xl space-y-6">
<h1 className="text-3xl font-bold">إدارة الخدمات</h1>

    <form
      onSubmit={addService}
      className="space-y-4 rounded-xl bg-white p-6 shadow"
    >
      <h2 className="text-xl font-bold">إضافة خدمة جديدة</h2>

      <input
        className="w-full rounded-lg border p-3"
        placeholder="اسم الخدمة"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <textarea
        className="w-full rounded-lg border p-3"
        placeholder="وصف الخدمة"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <input
        className="w-full rounded-lg border p-3"
        type="number"
        min="0"
        placeholder="السعر بالريال"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-6 py-3 text-white"
      >
        إضافة الخدمة
      </button>
    </form>

    <section className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-xl font-bold">خدمات شركتك</h2>

      {loading ? (
        <p>جاري تحميل الخدمات...</p>
      ) : services.length === 0 ? (
    <p>لا توجد خدمات مضافة حتى الآن.</p>
      ) : (
        services.map((service) => (
          <div
            key={service.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
          >
            <div>
              <h3 className="font-bold">{service.service_name}</h3>
              <p className="text-sm text-gray-600">
                {service.description}
              </p>
              <p className="mt-2 font-semibold">
                السعر: {service.price ?? "غير محدد"} ريال
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => editService(service)}
                className="rounded-lg bg-amber-500 px-4 py-2 text-white"
              >
                تعديل
              </button>

              <button
                onClick={() => deleteService(service.id)}
                className="rounded-lg bg-red-600 px-4 py-2 text-white"
              >
                حذف
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  </div>
</main>
);
}