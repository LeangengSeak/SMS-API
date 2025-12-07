import { Router } from "express";
import { AuthAdminService } from "../../services/admin/authAdmin.service";
import { AuthAdminController } from "../../controllers/admin/authAdmin.controller";
import { authenticateJWT } from "../../shared/strategies/jwt.strategy";
import { validateAdminApiKey, validationRefreshTokenApiKey } from "../../middlewares/apiKey";

const authAdminRoutes = Router();

const authAdminService = new AuthAdminService();
const authAdminController = new AuthAdminController(authAdminService);

authAdminRoutes.post(
  "/register",
  validateAdminApiKey,
  authAdminController.registerAdmin
);

authAdminRoutes.post("/login", validateAdminApiKey, authAdminController.loginAdmin);

authAdminRoutes.post("/logout", authenticateJWT, authAdminController.logout);

authAdminRoutes.put(
  "/password/reset",
  authenticateJWT,
  authAdminController.resetPassword
);

authAdminRoutes.post("/password/forgot", validateAdminApiKey, authAdminController.forgotPassword);

authAdminRoutes.post("/password/verify-otp", validateAdminApiKey, authAdminController.verifyOtp);

authAdminRoutes.put("/password/change", validateAdminApiKey, authAdminController.changePassword);

authAdminRoutes.post("/token/refresh", validationRefreshTokenApiKey, authAdminController.refreshToken);

authAdminRoutes.get("/me", authenticateJWT, authAdminController.getMe);

export default authAdminRoutes;
