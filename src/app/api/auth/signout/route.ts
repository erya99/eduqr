import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

export async function POST() {
  const res = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/`, { status: 303 });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
