import { Request, Response } from "express";
import { asyncHandler } from "../../middlewares/asyncHandler";
import { NotFoundException } from "../../shared/utils/catch-errors";
import { AuthAdminService } from "../../services/admin/authAdmin.service";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerAdminSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} from "../../shared/validators/auth.validator";
import { HTTPSTATUS } from "../../config/http-config";

export class AuthAdminController {
  constructor(private authAdminService: AuthAdminService) {
    this.authAdminService = authAdminService;
  }

  public registerAdmin = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const body = registerAdminSchema.parse({ ...req.body });

      const admin = await this.authAdminService.register(body);

      return res.status(HTTPSTATUS.CREATED).json({
        status: "success",
        message: "Admin registered successfully",
        data: admin,
      });
    }
  );

  public loginAdmin = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const body = loginSchema.parse({...req.body})

      const { admin, accessToken, refreshToken } = await this.authAdminService.login(body);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "Admin logged in successfully",
        data: { admin, tokens: { accessToken, refreshToken } }
      });
    }
  );

  public forgotPassword = asyncHandler(async(req: Request, res: Response): Promise<any>=>{
    const { email } = forgotPasswordSchema.parse({...req.body});

    await this.authAdminService.forgotPassword(email);

    return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "OTP sent!"
    })
  })

  public verifyOtp = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const { email, otp } = verifyOtpSchema.parse({...req.body});

      await this.authAdminService.verifyOtp(email, otp);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "OTP verified successfully",
      });
    }
  );

  public changePassword = asyncHandler(async(req: Request, res: Response): Promise<any>=>{
    const body = changePasswordSchema.parse({...req.body});

    await this.authAdminService.changePassword(body);

    return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "Password changed successfully"
    })
  })

  public resetPassword = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const user = req.user;
      if (!user) throw new NotFoundException("User not found");

      const body = resetPasswordSchema.parse(req.body);

      const resetData = { ...body, user };

      await this.authAdminService.resetPassword(resetData);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "Password reset successfully",
      });
    }
  );

  public refreshToken = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const refreshToken = req.headers["x-refresh-token"] as string;
      if (!refreshToken) {
        throw new NotFoundException("Refresh token not found");
      }

      const { accessToken, newRefreshToken } =
        await this.authAdminService.refreshToken(refreshToken);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        tokens: { accessToken, refreshToken: newRefreshToken },
      });
    }
  );

  public logout = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const sessionId = req.sessionId;
      if (!sessionId) throw new NotFoundException("Session not found");

      await this.authAdminService.logout(sessionId);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "Logged out successfully",
      });
    }
  );

  public getMe = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const user = req.user;
      if (!user) throw new NotFoundException("User not found");

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        data: user,
      });
    }
  );
}
