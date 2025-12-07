import { Router } from "express";
import { AuthStudentService } from "../../services/student/authStudent.service";
import { AuthStudentController } from "../../controllers/student/authStudent.controller";
import { authenticateJWT } from "../../shared/strategies/jwt.strategy";
import { AuthAdminController } from "../../controllers/admin/authAdmin.controller";
import { AuthAdminService } from "../../services/admin/authAdmin.service";
import { validateStudentApiKey, validationRefreshTokenApiKey } from "../../middlewares/apiKey";

const authStudentRoutes = Router();

const authStudentService = new AuthStudentService();
const authAdminService = new AuthAdminService();
const authAdminController = new AuthAdminController(authAdminService);
const authStudentController = new AuthStudentController(authStudentService);

authStudentRoutes.post('/login', validateStudentApiKey, authStudentController.loginStudent);

authStudentRoutes.post('/logout', authenticateJWT, authAdminController.logout);

authStudentRoutes.put('/password/reset', authenticateJWT, authAdminController.resetPassword);

authStudentRoutes.get('/me', authenticateJWT, authAdminController.getMe);

authStudentRoutes.post('/token/refresh', validationRefreshTokenApiKey, authStudentController.refreshToken);

export default authStudentRoutes;
