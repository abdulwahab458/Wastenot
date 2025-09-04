import { NextResponse } from "next/server";
import Donation from "@/models/Donation";
import { connectionDB } from "@/lib/db";

export async function GET() {
    await connectionDB();

    try {
        const totalDonations = await Donation.countDocuments();
        const activeDonations = await Donation.countDocuments({ status: "active" });
        const expiredDonations = await Donation.countDocuments({ status: "expired" });

        return NextResponse.json(
            {
                totalDonations,
                activeDonations,
                expiredDonations,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Impact API Error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
