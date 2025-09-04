import { NextResponse } from "next/server";
import Donation from "@/models/Donation";
import { connectionDB } from "@/lib/db";
import { getUserFromRequest } from "@/lib/getUserFromToken";

export async function GET(req: Request) {
  await connectionDB();

  try {
    const { searchParams } = new URL(req.url);

    // Build filters dynamically
    const filters: Record<string, any> = { status: "active" };

    const foodType = searchParams.get("foodType");
    if (foodType) {
      filters.foodType = { $regex: new RegExp(foodType, "i") }; // case-insensitive
    }

    const expiryDate = searchParams.get("expiryDate");
    if (expiryDate) {
      filters.expiryDate = { $lte: new Date(expiryDate) }; // only those expiring before/at given date
    }

    // (optional) more filters later e.g. location

    const donations = await Donation.find(filters)
      .populate("donatorId", "name email phone") // show basic donor info
      .sort({ createdAt: -1 }); // newest first

    return NextResponse.json({ donations }, { status: 200 });
  } catch (error) {
    console.error("Get Donations API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


export async function POST(req: Request) {
  await connectionDB();

  try {
    // Get the logged-in user
    const user = await getUserFromRequest({ roles: ["donator"] });
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { foodType, quantity, description, address, phone, expiryDate, qualityCheck } =
      await req.json();

    // Validate fields
    if (!foodType || !quantity || !description || !address || !phone || !expiryDate) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // Check quality flag
    if (!qualityCheck) {
      return NextResponse.json({ error: "Donation rejected: qualityCheck must be true" }, { status: 400 });
    }

    const donation = await Donation.create({
      foodType,
      quantity,
      description,
      address,
      phone,
      expiryDate: new Date(expiryDate),
      qualityCheck,
      status: "active",
      donatorId: user.id,
    });

    return NextResponse.json({ message: "Donation created", donation }, { status: 201 });
  } catch (error) {
    console.error("Create Donation API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
