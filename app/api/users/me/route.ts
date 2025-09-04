import { NextResponse } from "next/server"; 
import User from "@/models/User";
import { getUserFromRequest } from "@/lib/getUserFromToken";
import { connectionDB } from "@/lib/db";

export async function GET() {
  await connectionDB();

  const userPayload = await getUserFromRequest(); // ✅ await it

  if (!userPayload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await User.findById(userPayload.id).select("-password");

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user }, { status: 200 });
}
