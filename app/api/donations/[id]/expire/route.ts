import { NextResponse } from "next/server";
import Donation from "@/models/Donation";
import { getUserFromRequest } from "@/lib/getUserFromToken";
import { connectionDB } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  await connectionDB();

  // Option 1: Require donator or admin to expire manually
  const userPayload = await getUserFromRequest({ roles: ["donator", "receiver"] });
  if (!userPayload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const donation = await Donation.findById(params.id);
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    // Donators can only expire their own donation
    if (
      userPayload.role === "donator" &&
      donation.donatorId.toString() !== userPayload.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    donation.status = "expired";
    await donation.save();

    return NextResponse.json(
      { message: "Donation marked as expired", donation },
      { status: 200 }
    );
  } catch (error) {
    console.error("Expire Donation API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
