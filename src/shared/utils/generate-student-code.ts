import StudentModel from "../../models/student.model";

// Generate unique student code like s001, s002, s003...
export async function generateStudentCode(): Promise<string> {
  // Find all students and get the highest number
  const allStudents = await StudentModel.find()
    .select("studentCode")
    .lean();

  let nextNumber = 1;

  // If students exist, find the max number from all student codes
  if (allStudents.length > 0) {
    const maxNumber = allStudents.reduce((max, student) => {
      if (student.studentCode && student.studentCode.startsWith('s00')) {
        const num = parseInt(student.studentCode.substring(3), 10);
        return num > max ? num : max;
      }
      return max;
    }, 0);
    
    nextNumber = maxNumber + 1;
  }

  // Format as s00 + number
  const studentCode = `s00${nextNumber}`;

  return studentCode;
}
