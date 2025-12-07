import { z } from "zod";

export const emailSchema = z.string().email().trim().min(5).max(255);
export const passwordSchema = z
    .string()
    .trim()
    .min(8, "Password must be at least 8 characters")
    .max(255)
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const verificationOtpSchema = z.string().trim().length(6);

export const registerAdminSchema = z.object({
    name: z.string().trim().min(1).max(100),
    email: emailSchema,
    password: passwordSchema,
}).strict();

export const registerStudentSchema = z.object({
    firstName: z.string().trim().min(1).max(50),
    lastName: z.string().trim().min(1).max(50),
    gender: z.enum(["Male", "Female"]),
    email: emailSchema,
}).strict();

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string(),
    userAgent: z.string().optional(),
}).strict();

export const forgotPasswordSchema = z.object({
    email: emailSchema
}).strict();

export const changePasswordSchema = z.object({
    otp: verificationOtpSchema,
    email: emailSchema,
    newPassword: passwordSchema,
    confirmPassword: passwordSchema
}).strict().refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export const resetPasswordSchema = z.object({
    currentPassword: z.string(),
    newPassword: passwordSchema,
    confirmPassword: passwordSchema
}).strict().refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export const verifyOtpSchema = z.object({
    email: emailSchema,
    otp: verificationOtpSchema,
}).strict();