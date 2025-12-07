import { sendMail } from "../../mailers/mailer";
import {
  passwordResetTemplate,
  registrationTemplate,
  resetPasswordStudentTemplate,
} from "../../mailers/templates/template";
import VerificationModel from "../../models/verification.model";
import { VerificationEnum } from "../../shared/enums/verification.enum";
import { credentialsDTO } from "../../shared/interfaces/verification.interface";
import { InternalServerException } from "../../shared/utils/catch-errors";
import { tenMinutesFromNow } from "../../shared/utils/date-time";
import { generateUniqueCode } from "../../shared/utils/otp-generate";

export class VerificationService {
  public async sendCredentials(credentialData: credentialsDTO) {
    const { firstName, lastName, email, password } = credentialData;

    const result = await sendMail({
      to: email,
      ...registrationTemplate(firstName, lastName, email, password),
    });

    if (!result) {
      throw new InternalServerException("Failed to send credentials email");
    }
  }

  public async sendResetPasswordEmail(resetData: credentialsDTO) {
    const { firstName, lastName, email, password } = resetData;

    const result = await sendMail({
      to: email,
      ...resetPasswordStudentTemplate(firstName, lastName, email, password),
    });

    if (!result) {
      throw new InternalServerException("Failed to send reset password email");
    }
  }

  public async sendOTPEmail(email: string, userId: string, role: "admin" | "student") {
    const plainCode = generateUniqueCode();

    await VerificationModel.create({
      userId,
      userType: role,
      type: VerificationEnum.PASSWORD_RESET,
      expireAt: tenMinutesFromNow(),
      otp: plainCode,
    });

    const result = await sendMail({
      to: email,
      ...passwordResetTemplate(plainCode),
    });

    if (!result) {
      throw new InternalServerException("Failed to send OTP email");
    }
  }
}
