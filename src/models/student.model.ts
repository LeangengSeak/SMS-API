import mongoose, { Document, Schema } from "mongoose";
import { comparePassword, hashValue } from "../shared/utils/bcrypt";

export interface IStudent extends Document {
    firstName: string;
    lastName: string;
    gender: "Male" | "Female";
    email: string;
    password: string;
    studentCode: string;
    role: "student";
    // Method
    comparePassword(password: string): Promise<boolean>;
}


const studentSchema = new Schema<IStudent>({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName:{
        type: String,
        required: true,
        trim: true
    },
    gender:{
        type: String,
        required: true,
        enum: ["Male", "Female"]
    },
    email:{
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    password:{
        type: String,
        required: true,
    },
    studentCode:{
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    role:{
        type: String,
        default: "student",
        enum: ["student"]
    }
},{
    timestamps: true,
     toJSON: {},
})

studentSchema.pre("save", async function() {
    if (this.isModified("password")) {
        this.password = await hashValue(this.password);
    }
    return;
});

studentSchema.methods.comparePassword = async function(password: string){
    return await comparePassword(password, this.password);
}

studentSchema.set("toJSON",{
    transform: (doc: Document, ret: any)=>{
        delete ret.password;
        delete ret.__v;
        return ret;
    }
})

const StudentModel = mongoose.model<IStudent>("Student", studentSchema);

export default StudentModel;