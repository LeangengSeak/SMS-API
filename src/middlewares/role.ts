import { Request, RequestHandler } from "express";
import { UnauthorizedException } from "../shared/utils/catch-errors";
import { ErrorCode } from "../shared/enums/error-code.enum";

export interface AuthenticatedRequest extends Request {
  user?: Express.User & { role?: string; userType?: "admin" | "student" };
  sessionId?: string;
}

// Helper to check if user is authenticated
const checkAuthenticated = (req: AuthenticatedRequest): void => {
  if (!req.user) {
    throw new UnauthorizedException(
      "User not authenticated",
      ErrorCode.AUTH_TOKEN_NOT_FOUND
    );
  }
};

// Check if user is admin
export const requireAdmin: RequestHandler = (req, res, next) => {
  const authReq = req as AuthenticatedRequest;
  checkAuthenticated(authReq);

  if (authReq.user!.role !== "admin") {
    throw new UnauthorizedException(
      "Only admins can access this resource",
      ErrorCode.AUTH_UNAUTHORIZED_ACCESS
    );
  }

  next();
};

// Check if user is student
export const requireStudent: RequestHandler = (req, res, next) => {
  const authReq = req as AuthenticatedRequest;
  checkAuthenticated(authReq);

  if (authReq.user!.role !== "student") {
    throw new UnauthorizedException(
      "Only students can access this resource",
      ErrorCode.AUTH_UNAUTHORIZED_ACCESS
    );
  }

  next();
};

// Check if user has any of the allowed roles
export const requireRole = (allowedRoles: string[]): RequestHandler => {
  return (req, res, next) => {
    const authReq = req as AuthenticatedRequest;
    checkAuthenticated(authReq);

    if (!allowedRoles.includes(authReq.user!.role as string)) {
      throw new UnauthorizedException(
        "You don't have permission to access this resource",
        ErrorCode.AUTH_UNAUTHORIZED_ACCESS
      );
    }

    next();
  };
};
