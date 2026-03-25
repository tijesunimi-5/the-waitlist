import mongoose, { Schema, Document } from "mongoose";

export interface IVisitor extends Document {
  visitorId: string;
  userAgent: string;
  totalTimeSpent: number; // in seconds
  visitCount: number;
  firstVisit: Date;
  lastVisit: Date;
}

const VisitorSchema = new Schema<IVisitor>({
  visitorId: { type: String, required: true, unique: true },
  userAgent: { type: String, default: "Unknown" },
  totalTimeSpent: { type: Number, default: 0 },
  visitCount: { type: Number, default: 0 },
  firstVisit: { type: Date, default: Date.now },
  lastVisit: { type: Date, default: Date.now },
});

export default mongoose.models.Visitor ||
  mongoose.model<IVisitor>("Visitor", VisitorSchema);
