import StudentModel from "../../models/student.model";
import { ErrorCode } from "../../shared/enums/error-code.enum";
import { registerStudentDTO } from "../../shared/interfaces/auth.interface";
import { BadRequestException } from "../../shared/utils/catch-errors";
import { generatePassword } from "../../shared/utils/generate-password";
import { generateStudentCode } from "../../shared/utils/generate-student-code";
import { VerificationService } from "../verification/verification.service";

export class AdminService {
  private verificationService = new VerificationService();

  public async register(registerData: registerStudentDTO) {
    const { firstName, lastName, email, gender } = registerData;

    const exitingStudent = await StudentModel.exists({ email });

    if (exitingStudent)
      throw new BadRequestException(
        "Student with this email already exists",
        ErrorCode.AUTH_EMAIL_ALREADY_EXISTS
      );

    const password = generatePassword();
    const studentCode = await generateStudentCode();

    const newStudent = new StudentModel({
      firstName,
      lastName,
      email,
      gender,
      password,
      studentCode,
    });
    await newStudent.save();

    await this.verificationService.sendCredentials({
      firstName,
      lastName,
      email,
      password,
    });

    return newStudent;
  }

  public async resetPasswordStudent(studentId: string) {
    if (!studentId) {
      throw new BadRequestException(
        "Student ID is required",
        ErrorCode.RESOURCE_NOT_FOUND
      );
    }

    const student = await StudentModel.findById(studentId);
    if (!student) {
      throw new BadRequestException(
        "Student not found",
        ErrorCode.RESOURCE_NOT_FOUND
      );
    }

    const newPassword = generatePassword();
    student.password = newPassword;
    await student.save();
    await this.verificationService.sendResetPasswordEmail({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      password: newPassword,
    });
    return { studentCode: student.studentCode };
  }

  public async deleteStudent(studentId: string) {
    const student = await StudentModel.findById(studentId);
    if (!student) {
      throw new BadRequestException(
        "Student not found",
        ErrorCode.RESOURCE_NOT_FOUND
      );
    }
    await StudentModel.findByIdAndDelete(studentId);
    return;
  }
}
