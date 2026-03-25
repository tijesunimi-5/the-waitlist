import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Collaborator from "@/models/Collaborator";

export async function POST(req: Request) {
  try {
    await connectToDatabase();

    const body = await req.json();

    // Basic validation
    if (!body.email || !body.name || !body.message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const newCollaborator = await Collaborator.create(body);

    return NextResponse.json(
      { message: "Application received", id: newCollaborator._id },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "Collaborate API Error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
