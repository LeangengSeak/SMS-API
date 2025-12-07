import jwt, { SignOptions, VerifyOptions } from "jsonwebtoken";
import { config } from "../../config/app-config";

export type AccessPayload = {
  userId: string;
  sessionId: string;
  userType: "admin" | "student";
};

export type RefreshPayload = {
  sessionId: string;
};

type SignOptsAndSecret = SignOptions & {
  secret: string;
};

export const accessTokenSignOptions: SignOptsAndSecret = {
    expiresIn: config.JWT.EXPIRES_IN as `${number}${"m"}`,
    secret: config.JWT.SECRET,
}

export const refreshTokenSignOptions: SignOptsAndSecret = {
    expiresIn: config.JWT.REFRESH_EXPIRES_IN as `${number}${"d"}`,
    secret: config.JWT.REFRESH_SECRET,
}



export const signJwtToken = (
  payload: AccessPayload | RefreshPayload,
  options?: SignOptsAndSecret
) => {
  const { secret, ...opts } = options || accessTokenSignOptions;

  // Add audience based on user type
  let signOptions: any = opts;
  if ("userType" in payload) {
    const audience = payload.userType === "admin" ? "admin" : "student";
    signOptions = { ...opts, audience };
  }

  return jwt.sign(payload, secret, signOptions);
};

export const verifyJwtToken = <TPayload extends object = AccessPayload>(
  token: string,
  options?: VerifyOptions & { secret: string }
) => {
  try {
    const { secret = config.JWT.SECRET, ...opts } = options || {};
    const payload = jwt.verify(token, secret, opts) as TPayload;
    return { payload };
  } catch (err: any) {
    return { error: err.message };
  }
};
