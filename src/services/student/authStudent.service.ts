import SessionModel from "../../models/session.model";
import { config } from "../../config/app-config";
import StudentModel from "../../models/student.model";
import { ErrorCode } from "../../shared/enums/error-code.enum";
import { loginDTO } from "../../shared/interfaces/auth.interface";
import { BadRequestException } from "../../shared/utils/catch-errors";
import {
  RefreshPayload,
  refreshTokenSignOptions,
  signJwtToken,
  verifyJwtToken,
} from "../../shared/utils/jwt";
import { ONE_DAY_IN_MS, calculateExpirationDate } from "../../shared/utils/date-time";

export class AuthStudentService {
  public async login(loginData: loginDTO) {
    const { email, password, userAgent } = loginData;

    // Find student by email
    const student = await StudentModel.findOne({ email });
    if (!student) {
      throw new BadRequestException(
        "Invalid email or password",
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    // Verify password
    const isPasswordValid = await student.comparePassword(password);
    if (!isPasswordValid) {
      throw new BadRequestException(
        "Invalid email or password",
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    // Create session
    const session = await (SessionModel.create as any)({
      userId: student._id,
      userAgent,
      userType: "student",
    });

    // Generate tokens
    const accessToken = signJwtToken({
      userId: student._id.toString(),
      sessionId: session._id.toString(),
      userType: "student",
    });

    const refreshToken = signJwtToken(
      { sessionId: session._id.toString() },
      refreshTokenSignOptions
    );

    return { student, accessToken, refreshToken };
  }

  public async refreshToken(refreshToken: string) {
    const { payload } = verifyJwtToken<RefreshPayload>(refreshToken, {
      secret: refreshTokenSignOptions.secret,
    });

    if (!payload) {
      throw new BadRequestException(
        "Invalid refresh token",
        ErrorCode.AUTH_INVALID_TOKEN
      );
    }

    const session = await SessionModel.findById(payload.sessionId);
    const now = new Date();

    if (!session) {
      throw new BadRequestException("Session not found");
    }

    if (session.expiredAt.getTime() < now.getTime()) {
      throw new BadRequestException(
        "Session has expired",
        ErrorCode.AUTH_SESSION_EXPIRED
      );
    }

    const sessionRequireRefresh =
      session.expiredAt.getTime() - now.getTime() <= ONE_DAY_IN_MS;

    if (sessionRequireRefresh) {
      session.expiredAt = calculateExpirationDate(
        config.JWT.REFRESH_EXPIRES_IN
      );
      await session.save();
    }

    const newRefreshToken = signJwtToken(
      { sessionId: session._id.toString() },
      refreshTokenSignOptions
    );

    const accessToken = signJwtToken({
      userId: String(session.userId),
      sessionId: session._id.toString(),
      userType: session.userType,
    });

    return { accessToken, newRefreshToken };
  }
}
