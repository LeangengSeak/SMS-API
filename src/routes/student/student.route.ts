import { Router } from "express";
import { authenticateJWT } from "../../shared/strategies/jwt.strategy";
import { StudentController } from "../../controllers/student/student.controller";
import { StudentService } from "../../services/student/student.service";
import { validateAdminApiKey } from "../../middlewares/apiKey";
import { requireRole } from "../../middlewares/role";

const studentRoutes = Router();

const studentService = new StudentService();
const studentController = new StudentController(studentService);

studentRoutes.use(validateAdminApiKey, authenticateJWT, requireRole(["admin"]));

studentRoutes.get('/', studentController.getAllStudents);

studentRoutes.get('/:id', studentController.getStudentById);

studentRoutes.patch("/:id", studentController.updateStudent);


export default studentRoutes;