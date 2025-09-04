import { NextResponse } from "next/server";
import Donation from "@/models/Donation";
import { connectionDB } from "@/lib/db";
import { getUserFromRequest } from "@/lib/getUserFromToken";
export async function GET(
  req: Request,
  { params }: { params: { id: string } } // ✅ params is available only here
) {
  await connectionDB();

  try {
    const donation = await Donation.findById(params.id)
      .populate("donatorId", "name email phone");

    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    // Add any other GET-by-ID logic you need here
    // e.g., include extra fields, checks, formatting

    return NextResponse.json({ donation }, { status: 200 });
  } catch (error) {
    console.error("Get Donation by ID API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
//  PUT (update donation)
export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    await connectionDB();

    const userPayload = await getUserFromRequest({ roles: ["donator"] });
    if (!userPayload) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = params;
        const body = await req.json();

        const donation = await Donation.findById(id);
        if (!donation) {
            return NextResponse.json({ error: "Donation not found" }, { status: 404 });
        }

        // Check ownership
        if (donation.donatorId.toString() !== userPayload.id) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Update fields
        Object.assign(donation, body, { updatedAt: new Date() });

        await donation.save();

        return NextResponse.json({ message: "Donation updated", donation }, { status: 200 });
    } catch (error) {
        console.error("Update Donation API Error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}


// DELETE (remove donation)
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  await connectionDB();

  const userPayload = await getUserFromRequest({ roles: ["donator"] });
  if (!userPayload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const donation = await Donation.findById(params.id);
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    // Check ownership
    if (donation.donatorId.toString() !== userPayload.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await donation.deleteOne();

    return NextResponse.json({ message: "Donation deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Delete Donation API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
