import { Request, Response } from "express";
import { asyncHandler } from "../../middlewares/asyncHandler";
import { StudentService } from "../../services/student/student.service";
import { HTTPSTATUS } from "../../config/http-config";
import z from "zod";
import { updateStudentSchema } from "../../shared/validators/student.validator";

export class StudentController {
    constructor(private studentService: StudentService) {
        this.studentService = studentService;
    }

    public getAllStudents = asyncHandler(async (req: Request, res: Response): Promise<any> => {
        const page = parseInt(req.query.page as string) || 1;
        const per_page = parseInt(req.query.per_page as string) || 15;
        const sort_dir = (req.query.sort_dir as string)?.toLowerCase() === 'desc' ? 'desc' : 'asc';
        const search = (req.query.search as string) || '';
        const student_code = (req.query.student_code as string) || '';

        const result = await this.studentService.getAllStudents({
            page,
            per_page,
            sort_dir,
            search,
            student_code
        });

        return res.status(HTTPSTATUS.OK).json({
            status: "success",
            message: "Students retrieved successfully",
            data: result.students,
            pagination: {
                page: result.page,
                per_page: result.per_page,
                total: result.total,
                total_pages: result.total_pages
            }
        });
    });

    public getStudentById = asyncHandler(async (req: Request, res: Response): Promise<any> => {
        const studentId = z.string().parse(req.params.id);
        const student = await this.studentService.getStudentById(studentId);

        return res.status(HTTPSTATUS.OK).json({
            status: "success",
            message: "Student retrieved successfully",
            data: student
        });
    });

    public updateStudent = asyncHandler(async (req: Request, res: Response): Promise<any> => {
        const studentId = z.string().parse(req.params.id);
        const updateData = updateStudentSchema.parse({...req.body});

        const student = await this.studentService.updateStudent(studentId, updateData);

        return res.status(HTTPSTATUS.OK).json({
            status: "success",
            message: "Student updated successfully",
            data: student
        });
    });
}