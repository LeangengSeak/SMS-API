import { Request, Response, NextFunction } from "express";
import { UnauthorizedException } from "../shared/utils/catch-errors";
import { config } from "../config/app-config";
import { ErrorCode } from "../shared/enums/error-code.enum";
import { createApiKeyRateLimiter } from "./rateLimiter";

const adminRateLimiter = createApiKeyRateLimiter({
  windowMs: 60 * 1000, 
  maxRequests: 100, 
  keyGenerator: (req: Request) => req.headers["x-admin-api-key"] as string || req.ip || "unknown"
});

const studentRateLimiter = createApiKeyRateLimiter({
  windowMs: 60 * 1000, 
  maxRequests: 50, 
  keyGenerator: (req: Request) => req.headers["x-student-api-key"] as string || req.ip || "unknown"
});

const refreshTokenRateLimiter = createApiKeyRateLimiter({
  windowMs: 60 * 1000, 
  maxRequests: 20, 
  keyGenerator: (req: Request) => req.headers["x-refresh-token-api-key"] as string || req.ip || "unknown"
});

export const validateAdminApiKey = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.headers["x-admin-api-key"] as string;
  const expectedApiKey = config.ADMIN_API_KEY;

  if (!apiKey) {
    throw new UnauthorizedException(
      "Admin registration API key is required in 'x-admin-api-key' header",
      ErrorCode.ACCESS_UNAUTHORIZED
    );
  }

  if (apiKey !== expectedApiKey) {
    throw new UnauthorizedException("Invalid admin registration API key");
  }

  adminRateLimiter(req, res, next);
};

export const validateStudentApiKey = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.headers["x-student-api-key"] as string;
  const expectedApiKey = config.STUDENT_API_KEY;

  if (!apiKey) {
    throw new UnauthorizedException(
      "Student API key is required in 'x-student-api-key' header",
      ErrorCode.ACCESS_UNAUTHORIZED
    );
  }

  if (apiKey !== expectedApiKey) {
    throw new UnauthorizedException("Invalid student API key");
  }

  studentRateLimiter(req, res, next);
};

export const validationRefreshTokenApiKey = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.headers["x-refresh-token-api-key"] as string;
  const expectedApiKey = config.REFRESH_TOKEN_API_KEY;

  if (!apiKey) {
    throw new UnauthorizedException(
      "Refresh token API key is required in 'x-refresh-token-api-key' header",
      ErrorCode.ACCESS_UNAUTHORIZED
    );
  }
  if (apiKey !== expectedApiKey) {
    throw new UnauthorizedException("Invalid refresh token API key");
  }

  refreshTokenRateLimiter(req, res, next);
};