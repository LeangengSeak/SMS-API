import mongoose, { Document } from "mongoose";
import { comparePassword, hashValue } from "../shared/utils/bcrypt";

export interface IAdmin extends Document {
    name: string;
    email: string;
    password: string;
    role: "admin";
    // Method
    comparePassword(password: string): Promise<boolean>;
}

const adminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: { type: String, default: "admin", enum: ["admin"] },
}, {
  timestamps: true,
  toJSON: {},
});

adminSchema.pre("save", async function(){
    if(this.isModified("password")){
        this.password = await hashValue(this.password)
    }
    return;
})

adminSchema.methods.comparePassword = async function(password: string){
    return await comparePassword(password, this.password)
}

adminSchema.set("toJSON", {
    transform: (doc: Document, ret: any)=>{
        delete ret.password;
        delete ret.__v;
        return ret;
    }
})

const AdminModel = mongoose.model<IAdmin>("Admin", adminSchema);

export default AdminModel;