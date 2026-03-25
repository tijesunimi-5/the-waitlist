import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Visitor from "@/models/Visitor";

// Define the exact shape of our MongoDB update object
type UpdateQuery = {
  $inc: { totalTimeSpent: number; visitCount?: number };
  $set: { lastVisit: Date; userAgent?: string };
};

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const { visitorId, timeSpentSeconds, userAgent, isNewSession } =
      await req.json();

    if (!visitorId) {
      return NextResponse.json(
        { error: "No Visitor ID provided" },
        { status: 400 },
      );
    }

    // Build the strictly-typed update operation
    const updateData: UpdateQuery = {
      $inc: { totalTimeSpent: timeSpentSeconds || 0 },
      $set: { lastVisit: new Date() },
    };

    // Only set user agent if provided, and increment visit count if it's a brand new session
    if (userAgent) updateData.$set.userAgent = userAgent;
    if (isNewSession) updateData.$inc.visitCount = 1;

    // findOneAndUpdate with upsert: true guarantees NO duplicate IDs.
    // It creates the record if it's missing, or updates it if it exists.
    await Visitor.findOneAndUpdate({ visitorId }, updateData, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(
      "Tracker API Error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
