import { NextResponse } from "next/server";
import Donation from "@/models/Donation";
import { connectionDB } from "@/lib/db";

export async function PATCH() {
  await connectionDB();

  try {
    const now = new Date();

    // Find all expired but still "active"
    const result = await Donation.updateMany(
      { expiryDate: { $lt: now }, status: "active" },
      { $set: { status: "expired" } }
    );

    return NextResponse.json(
      { message: "Expired donations updated", count: result.modifiedCount },
      { status: 200 }
    );
  } catch (error) {
    console.error("Cron Expire Donations Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
