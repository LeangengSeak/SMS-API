import { Request, Response } from "express";
import { asyncHandler } from "../../middlewares/asyncHandler";
import { loginSchema } from "../../shared/validators/auth.validator";
import { AuthStudentService } from "../../services/student/authStudent.service";
import { HTTPSTATUS } from "../../config/http-config";
import { NotFoundException } from "../../shared/utils/catch-errors";

export class AuthStudentController {
  constructor(private authStudentService: AuthStudentService) {}
  public loginStudent = asyncHandler(
    async (req: Request, res: Response): Promise<any> => {
      const userAgent = req.get("user-agent") || "unknown";
      const body = loginSchema.parse({ ...req.body, userAgent });

      const { student, accessToken, refreshToken } =
        await this.authStudentService.login(body);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        message: "Student logged in successfully",
        data: { student, tokens: { accessToken, refreshToken } },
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
        await this.authStudentService.refreshToken(refreshToken);

      return res.status(HTTPSTATUS.OK).json({
        status: "success",
        tokens: { accessToken, refreshToken: newRefreshToken },
      });
    }
  );
}
