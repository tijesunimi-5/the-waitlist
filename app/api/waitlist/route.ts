import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Waitlist from "@/models/Waitlist";

export async function POST(req: Request) {
  try {
    await connectToDatabase();

    const body = await req.json();
    const { email, interests, visitorId } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Check if email already exists
    const existingUser = await Waitlist.findOne({ email });

    if (existingUser) {
      // OVERWRITE interests so if they unclick, it gets removed in the DB
      existingUser.interests = interests;
      await existingUser.save();
      return NextResponse.json(
        { message: "Waitlist updated successfully" },
        { status: 200 },
      );
    }

    // Create new entry if they don't exist
    const newEntry = await Waitlist.create({ email, interests, visitorId });

    return NextResponse.json(
      { message: "Added to waitlist", id: newEntry._id },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "Waitlist API Error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
