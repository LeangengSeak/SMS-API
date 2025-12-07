import mongoose, { Document, Schema } from "mongoose";
import { thirdtyDaysFromNow } from "../shared/utils/date-time";

interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  userType: "admin" | "student";
  userAgent?: string;
  createdAt: Date;
  expiredAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "userType",
    } as any,
    userType: {
      type: String,
      required: true,
      enum: ["admin", "student"],
    },
    userAgent: String,
    expiredAt: {
      type: Date,
      default: thirdtyDaysFromNow,
    },
  },
  { timestamps: true }
);

const SessionModel = mongoose.model<ISession>("Session", sessionSchema);

export default SessionModel;
