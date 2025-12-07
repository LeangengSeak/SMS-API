import { z } from "zod";

export const updateStudentSchema = z.object({
    firstName: z.string().trim().min(1).max(50).optional(),
    lastName: z.string().trim().min(1).max(50).optional(),
    gender: z.enum(["Male", "Female"]).optional(),
}).strict();