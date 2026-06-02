import { NextRequest, NextResponse } from "next/server";
import { notifyClients } from "../stream/route";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-notify-secret");
  if (secret !== process.env.NOTIFY_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  notifyClients("new_recommendations", body);

  return NextResponse.json({ ok: true });
}
