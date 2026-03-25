import mongoose, { Schema, Document } from "mongoose";

export interface ICollaborator extends Document {
  name: string;
  email: string;
  role: string;
  project: string;
  message: string;
  visitorId: string;
  createdAt: Date;
}

const CollaboratorSchema = new Schema<ICollaborator>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, required: true },
  project: { type: String, required: true },
  message: { type: String, required: true },
  visitorId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Collaborator ||
  mongoose.model<ICollaborator>("Collaborator", CollaboratorSchema);
