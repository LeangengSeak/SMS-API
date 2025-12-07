import { config } from "../../config/app-config";
import AdminModel from "../../models/admin.model";
import SessionModel from "../../models/session.model";
import StudentModel from "../../models/student.model";
import VerificationModel from "../../models/verification.model";
import { ErrorCode } from "../../shared/enums/error-code.enum";
import { VerificationEnum } from "../../shared/enums/verification.enum";
import {
  changePasswordDTO,
  loginDTO,
  registerAdminDTO,
  resetPasswordDTO,
} from "../../shared/interfaces/auth.interface";
import { comparePassword } from "../../shared/utils/bcrypt";
import {
  BadRequestException,
  NotFoundException,
} from "../../shared/utils/catch-errors";
import {
  calculateExpirationDate,
  ONE_DAY_IN_MS,
} from "../../shared/utils/date-time";
import {
  RefreshPayload,
  refreshTokenSignOptions,
  signJwtToken,
  verifyJwtToken,
} from "../../shared/utils/jwt";
import { VerificationService } from "../verification/verification.service";

export class AuthAdminService {
  private verificationService = new VerificationService();

  public async register(registerAdminData: registerAdminDTO) {
    const { name, email, password } = registerAdminData;

    // Check if an admin already exists
    const existingAdminCount = await AdminModel.countDocuments();
    if (existingAdminCount > 0) {
      throw new BadRequestException(
        "Only one admin is allowed in the system. An admin already exists."
      );
    }

    const newAdmin = new AdminModel({
      name,
      email,
      password,
    });

    await newAdmin.save();

    return newAdmin;
  }

  public async login(loginData: loginDTO) {
    const { email, password, userAgent } = loginData;

    const admin = await AdminModel.findOne({ email });
    if (!admin) {
      throw new BadRequestException(
        "Invalid email or password",
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      throw new BadRequestException(
        "Invalid email or password",
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    const session = await (SessionModel.create as any)({
      userId: admin._id,
      userAgent,
      userType: "admin",
    });

    const accessToken = signJwtToken({
      userId: admin._id.toString(),
      sessionId: session._id.toString(),
      userType: "admin",
    });

    const refreshToken = signJwtToken(
      { sessionId: session._id.toString() },
      refreshTokenSignOptions
    );

    return { admin, accessToken, refreshToken };
  }

  public async resetPassword(resetData: resetPasswordDTO) {
    const { user, currentPassword, newPassword, confirmPassword } = resetData;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException("Passwords do not match");
    }

    // Find user by role
    let existingUser;
    if (user.role === "admin") {
      existingUser = await AdminModel.findById(user._id);
    } else if (user.role === "student") {
      existingUser = await StudentModel.findById(user._id);
    }

    if (!existingUser) {
      throw new BadRequestException("User not found");
    }

    const isPasswordValid = await existingUser.comparePassword(currentPassword);

    if (!isPasswordValid) {
      throw new BadRequestException(
        "Current password is incorrect",
        ErrorCode.AUTH_INVALID_CREDENTIALS
      );
    }

    // Update and save password
    existingUser.password = newPassword;
    await existingUser.save();

    return;
  }

  public async forgotPassword(emailData: string) {
    const admin = await AdminModel.findOne({ email: emailData });

    if (admin) {
      const { email, role, _id } = admin;
      await this.verificationService.sendOTPEmail(email, _id.toString(), role);
    }

    return;
  }

  public async verifyOtp(email: string, otp: string) {
    const admin = await AdminModel.findOne({ email });

    if (!admin) {
      throw new NotFoundException(
        "Invalid or expired verification code.",
        ErrorCode.RESOURCE_NOT_FOUND
      );
    }

    const verificationRecords = await VerificationModel.find({
      userId: admin._id,
      type: VerificationEnum.PASSWORD_RESET,
      userType: "admin",
      expireAt: { $gt: new Date() },
    });

    if (!verificationRecords || verificationRecords.length === 0)
      throw new NotFoundException("Invalid or expired verification code.");

    for (const record of verificationRecords) {
      const isMatch = await comparePassword(otp, record.otp);
      if (isMatch) {
        return { valid: true };
      }
    }
    throw new NotFoundException("Invalid or expired verification code.");
  }

  public async changePassword(changePasswordData: changePasswordDTO) {
    const { email, otp, newPassword, confirmPassword } = changePasswordData;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException("Passwords do not match");
    }

    const admin = await AdminModel.findOne({ email });

    if (!admin) {
      throw new NotFoundException("User not found");
    }

    await this.verifyOtp(email, otp);

    admin.password = newPassword;
    await admin.save();

    await SessionModel.deleteMany({
      userId: admin._id,
      userType: "admin",
    });

    return;
  }

  public async logout(sessionId: string) {
    if (!sessionId) {
      throw new BadRequestException("Session is required for logout");
    }
    await SessionModel.findByIdAndDelete(sessionId);
    return;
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
