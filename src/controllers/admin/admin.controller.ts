import { Request, Response } from "express";
import { asyncHandler } from "../../middlewares/asyncHandler";
import { registerStudentSchema } from "../../shared/validators/auth.validator";
import { AdminService } from "../../services/admin/admin.service";
import { HTTPSTATUS } from "../../config/http-config";
import z from "zod";

export class AdminController {
    constructor(private adminService: AdminService){
        this.adminService = adminService;
    }
    public registerStudent = asyncHandler( async(req: Request, res: Response ): Promise<any> =>{
        const body = registerStudentSchema.parse({...req.body});
        
        const student = await this.adminService.register(body);

        return res.status(HTTPSTATUS.CREATED).
            json({
                status: "success",
                message: "Student registered successfully",
                data: student
            })
    })

    public resetPasswordStudent = asyncHandler(async(req: Request, res: Response): Promise<any>=>{
        const studentId = z.string().parse(req.params.id);

        const { studentCode } = await this.adminService.resetPasswordStudent(studentId);
        return res.status(HTTPSTATUS.OK).
            json({
                status: "success",
                message: `Password reset successfully for student with code: ${studentCode}`
            })
    })

    public deleteStudent = asyncHandler(async(req: Request, res: Response): Promise<any> =>{
        const studentId = z.string().parse(req.params.id);

        await this.adminService.deleteStudent(studentId);

        return res.status(HTTPSTATUS.OK).
            json({
                status: "success",
                message: `Student deleted successfully`
            })
    })
}