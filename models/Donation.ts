import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDonation extends Document {
  donatorId: mongoose.Types.ObjectId;
  foodType: string;
  quantity: string;
  description?: string;
  address: string;
  phone: string;
  expiryDate: Date;
  qualityCheck: boolean;
  status: "active" | "expired";
  createdAt: Date;
  updatedAt: Date;
}

const donationSchema = new Schema<IDonation>(
  {
    donatorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    foodType: { type: String, required: true, trim: true },
    quantity: { type: String, required: true },
    description: { type: String },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    expiryDate: { type: Date, required: true },
    qualityCheck: { type: Boolean, required: true },
    status: { type: String, enum: ["active", "expired"], default: "active" },
  },
  { timestamps: true }
);

// Compound index
donationSchema.index({ expiryDate: 1, status: 1 });

const Donation: Model<IDonation> =
  mongoose.models.Donation || mongoose.model<IDonation>("Donation", donationSchema);

export default Donation;
