import mongoose, { Schema, Document } from "mongoose";
import { hashValue } from "../shared/utils/bcrypt";

interface IVerification extends Document{
    userId: mongoose.Types.ObjectId;
    userType: "admin" | "student";
    otp: string;
    type: string;
    createAt: Date;
    expireAt: Date;
}

const verificationSchema = new Schema<IVerification>({
  userId:{
    type: Schema.Types.ObjectId,
    required: true,
    refPath: "userType"
  },
  userType:{
    type: String,
    required: true,
    enum: ["admin", "student"]
  },
  otp:{
    type: String,
    required: true,
    default: null
  },
  type:{
    type: String,
    required: true,
  },
  createAt:{
    type: Date,
    default: Date.now,
  },
  expireAt:{
    type: Date,
    required: true,
  }
})

verificationSchema.pre("save", async function () {
  if (this.isModified("otp")) {
    this.otp = await hashValue(this.otp as string);
  }
  return;
});


const VerificationModel = mongoose.model<IVerification>("Verification", verificationSchema);

export default VerificationModel