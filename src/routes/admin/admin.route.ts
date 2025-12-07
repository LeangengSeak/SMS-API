import { Router } from "express";
import { AdminController } from "../../controllers/admin/admin.controller";
import { AdminService } from "../../services/admin/admin.service";
import { authenticateJWT } from "../../shared/strategies/jwt.strategy";
import { requireRole } from "../../middlewares/role";
import { validateAdminApiKey } from "../../middlewares/apiKey";

const adminRoutes = Router();

const adminService = new AdminService();
const adminController = new AdminController(adminService);

adminRoutes.use(validateAdminApiKey, authenticateJWT, requireRole(["admin"]));

adminRoutes.post("/students", adminController.registerStudent);

adminRoutes.put("/students/:id/reset-password", adminController.resetPasswordStudent);

adminRoutes.delete("/students/:id", adminController.deleteStudent);

export default adminRoutes;
