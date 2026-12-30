
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    return NextResponse.json({
      reply: "تم استلام رسالتك بنجاح: " + (body.message || ""),
    });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ في المحادثة" },
      { status: 500 }
    );
  }
}