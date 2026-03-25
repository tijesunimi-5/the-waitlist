import mongoose, { Schema, Document } from "mongoose";

export interface IWaitlist extends Document {
  email: string;
  interests: string[];
  visitorId: string;
  createdAt: Date;
}

const WaitlistSchema = new Schema<IWaitlist>({
  email: { type: String, required: true, unique: true },
  interests: { type: [String], required: true },
  visitorId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// Prevent Mongoose from recompiling the model if it already exists
export default mongoose.models.Waitlist ||
  mongoose.model<IWaitlist>("Waitlist", WaitlistSchema);
