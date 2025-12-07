import { getEnv } from "../shared/utils/get-env";

const appConfig = ()=>({
    NODE_ENV: getEnv("NODE_ENV", "development"),
    APP_ORIGIN: getEnv("APP_ORIGIN"),
    PORT : getEnv("PORT", "3000"),
    MONGO_URI: getEnv("MONGO_URI"),
    ADMIN_API_KEY: getEnv("ADMIN_API_KEY"),
    STUDENT_API_KEY: getEnv("STUDENT_API_KEY"),
    REFRESH_TOKEN_API_KEY: getEnv("REFRESH_TOKEN_API_KEY"),
    JWT: {
        SECRET: getEnv("JWT_SECRET"),
        EXPIRES_IN: getEnv("JWT_EXPIRES_IN"),
        REFRESH_SECRET: getEnv("JWT_REFRESH_SECRET"),
        REFRESH_EXPIRES_IN: getEnv("JWT_REFRESH_EXPIRES_IN"),
    },
    MAILER_SENDER: getEnv("MAILER_SENDER"),
    SENDING_EMAIL_ADDRESS: getEnv("SENDING_EMAIL_ADDRESS"),
    SENDING_EMAIL_PASSWORD: getEnv("SENDING_EMAIL_PASSWORD"),
})

export const config = appConfig()