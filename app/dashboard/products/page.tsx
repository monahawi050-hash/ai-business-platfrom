"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Product = {
id: number;
product_name: string;
description: string | null;
price: number | null;
stock: number | null;
};

export default function ProductsPage() {
const [products, setProducts] = useState<Product[]>([]);
const [name, setName] = useState("");
const [description, setDescription] = useState("");
const [price, setPrice] = useState("");
const [stock, setStock] = useState("");
const [loading, setLoading] = useState(true);
const [userId, setUserId] = useState("");

const supabase = createClient();

async function loadProducts() {
const { data: { user } } = await supabase.auth.getUser();

if (!user) {
  setLoading(false);
  return;
}

setUserId(user.id);

const { data, error } = await supabase
  .from("Products")
  .select("id, product_name, description, price, stock")
  .eq("user_id", user.id)
  .order("id", { ascending: false });

if (error) {
  alert("حدث خطأ أثناء تحميل المنتجات: " + error.message);
} else {
  setProducts(data || []);
}

setLoading(false);
}

useEffect(() => {
loadProducts();
}, []);

async function addProduct(e: React.FormEvent<HTMLFormElement>) {
e.preventDefault();

if (!userId) {
  alert("يجب تسجيل الدخول أولاً");
  return;
}

const { error } = await supabase.from("Products").insert({
  user_id: userId,
  product_name: name,
  description,
  price: price === "" ? null : Number(price),
  stock: stock === "" ? null : Number(stock),
});

if (error) {
  alert("تعذر إضافة المنتج: " + error.message);
  return;
}

setName("");
setDescription("");
setPrice("");
setStock("");

await loadProducts();
alert("تمت إضافة المنتج بنجاح");
}

async function deleteProduct(id: number) {
if (!confirm("هل أنت متأكد من حذف المنتج؟")) return;

const { error } = await supabase
  .from("Products")
  .delete()
  .eq("id", id)
  .eq("user_id", userId);

if (error) {
  alert("تعذر حذف المنتج: " + error.message);
  return;
}

await loadProducts();
alert("تم حذف المنتج بنجاح");
}

async function editProduct(product: Product) {
const newName = prompt("اسم المنتج:", product.product_name);
if (newName === null || !newName.trim()) return;

const newDescription = prompt("وصف المنتج:", product.description || "");
if (newDescription === null) return;

const newPrice = prompt("السعر:", product.price?.toString() || "");
if (newPrice === null) return;

const newStock = prompt("الكمية المتوفرة:", product.stock?.toString() || "");
if (newStock === null) return;

if (
  (newPrice.trim() !== "" && !Number.isFinite(Number(newPrice))) ||
  (newStock.trim() !== "" && !Number.isInteger(Number(newStock)))
) {
  alert("أدخلي سعرًا وكمية صحيحة");
  return;
}

const { error } = await supabase
  .from("Products")
  .update({
    product_name: newName.trim(),
    description: newDescription,
    price: newPrice.trim() === "" ? null : Number(newPrice),
    stock: newStock.trim() === "" ? null : Number(newStock),
  })
  .eq("id", product.id)
  .eq("user_id", userId);

if (error) {
  alert("تعذر تعديل المنتج: " + error.message);
  return;
}

await loadProducts();
alert("تم تعديل المنتج بنجاح");
}

return (
<main dir="rtl" className="min-h-screen bg-gray-50 p-6 text-gray-900">
<div className="mx-auto max-w-4xl space-y-6">
<h1 className="text-3xl font-bold">إدارة المنتجات</h1>

    <form onSubmit={addProduct} className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-xl font-bold">إضافة منتج جديد</h2>

      <input
        className="w-full rounded-lg border p-3"
        placeholder="اسم المنتج"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <textarea
        className="w-full rounded-lg border p-3"
        placeholder="وصف المنتج"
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
      <input
        className="w-full rounded-lg border p-3"
        type="number"
        min="0"
        placeholder="الكمية المتوفرة"
        value={stock}
        onChange={(e) => setStock(e.target.value)}
      />

      <button type="submit" className="rounded-lg bg-blue-600 px-6 py-3 text-white">
        إضافة المنتج
      </button>
    </form>

    <section className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-xl font-bold">منتجات شركتك</h2>

      {loading ? (
        <p>جاري تحميل المنتجات...</p>
      ) : products.length === 0 ? (
        <p>لا توجد منتجات مضافة حتى الآن.</p>
      ) : (
        products.map((product) => (
          <div key={product.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
            <div>
              <h3 className="font-bold">{product.product_name}</h3>
              <p className="text-sm text-gray-600">{product.description}</p>
              <p className="mt-2 font-semibold">السعر: {product.price ?? "غير محدد"} ريال</p>
              <p className="mt-1">الكمية: {product.stock ?? "غير محددة"}</p>
            </div>

            <div className="flex gap-2">
              <button onClick={() => editProduct(product)} className="rounded-lg bg-amber-500 px-4 py-2 text-white">
                تعديل
              </button>
              <button onClick={() => deleteProduct(product.id)} className="rounded-lg bg-red-600 px-4 py-2 text-white">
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