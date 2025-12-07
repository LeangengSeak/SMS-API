import StudentModel from "../../models/student.model";
import { ErrorCode } from "../../shared/enums/error-code.enum";
import { GetAllStudentsDTO, updateDataDTO } from "../../shared/interfaces/student.interface";
import { NotFoundException } from "../../shared/utils/catch-errors";

export class StudentService {
    
    public async getAllStudents(queryDatas: GetAllStudentsDTO) {
        const { page, per_page, sort_dir, search, student_code } = queryDatas;
        
        let searchQuery: any = {};
        
        if (student_code) {
            searchQuery.studentCode = { $regex: student_code, $options: 'i' };
        } else if (search) {
            searchQuery.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { studentCode: { $regex: search, $options: 'i' } },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ['$firstName', ' ', '$lastName'] },
                            regex: search,
                            options: 'i'
                        }
                    }
                }
            ];
        }

        // Calculate pagination
        const skip = (page - 1) * per_page;
        const sortOrder = sort_dir === 'desc' ? -1 : 1;

        // Get total count for pagination
        const total = await StudentModel.countDocuments(searchQuery);

        // Fetch students with pagination and sorting
        const students = await StudentModel.find(searchQuery)
            .select("-password")
            .sort({ createdAt: sortOrder })
            .skip(skip)
            .limit(per_page);

        return {
            students,
            page,
            per_page,
            total,
            total_pages: Math.ceil(total / per_page)
        };
    }

    public async getStudentById(studentId: string) {
        const student = await StudentModel.findById(studentId).select("-password");
        
        if (!student) {
            throw new NotFoundException(
                "Student not found",
                ErrorCode.RESOURCE_NOT_FOUND
            );
        }

        return student;
    }

    public async updateStudent(studentId: string, updateData: updateDataDTO) {
        const student = await StudentModel.findById(studentId);
        
        if (!student) {
            throw new NotFoundException(
                "Student not found",
                ErrorCode.RESOURCE_NOT_FOUND
            );
        }

        // Update allowed fields
        const allowedFields: (keyof updateDataDTO)[] = ['firstName', 'lastName', 'gender'];
        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                (student as any)[field] = updateData[field];
            }
        });

        await student.save();
        
        const { password, ...studentData } = student.toObject();
        return studentData;
    }
}