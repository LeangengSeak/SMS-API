import passport, { PassportStatic } from "passport";
import {
  Strategy as JwtStrategy,
  ExtractJwt,
  StrategyOptionsWithRequest,
} from "passport-jwt";
import { UnauthorizedException } from "../utils/catch-errors";
import { ErrorCode } from "../enums/error-code.enum";
import { config } from "../../config/app-config";
import { NextFunction, Request, Response } from "express";
import SessionModel from "../../models/session.model";
import AdminModel from "../../models/admin.model";
import StudentModel from "../../models/student.model";

interface JwtPayload {
  userId: string;
  sessionId: string;
  userType: "admin" | "student";
}

type PassportAuthCallback = (
  req: Request,
  res: Response,
  next: NextFunction
) => void;

const options: StrategyOptionsWithRequest = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.JWT.SECRET,
  audience: ["admin", "student"],
  algorithms: ["HS256"],
  passReqToCallback: true,
};

export const setupJwtStrategy = (passport: PassportStatic) => {
  passport.use(
    new JwtStrategy(options, async (req, payload: JwtPayload, done) => {
      try {
        let user: any;

        if (payload.userType === "admin") {
          user = await AdminModel.findById(payload.userId).select("-password");
        } else if (payload.userType === "student") {
          user = await StudentModel.findById(payload.userId).select("-password");
        }

        if (!user) {
          return done(null, false);
        }

        // Check if session exists
        const session = await SessionModel.findById(payload.sessionId).lean();
        if (!session) {
          return done(null, false);
        }

        // Check if session is expired
        if (session.expiredAt && new Date(session.expiredAt) < new Date()) {
          await SessionModel.findByIdAndDelete(payload.sessionId).catch(() => {});
          return done(null, false);
        }

        // Attach data to request
        req.sessionId = payload.sessionId;
        user.userType = payload.userType;

        return done(null, user);
      } catch (error) {
        return done(error, false);
      }
    })
  );
};

export const authenticateJWT: PassportAuthCallback = (req, res, next) => {
  passport.authenticate(
    "jwt",
    { session: false },
    (err: Error | null, user: Express.User | null | false) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        return next(
          new UnauthorizedException(
            "Invalid or missing access token",
            ErrorCode.AUTH_TOKEN_NOT_FOUND
          )
        );
      }
      
      req.user = user;
      next();
    }
  )(req, res, next);
};
