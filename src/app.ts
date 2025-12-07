import express, { Request, Response } from "express";
import cors from "cors";
import { config } from "./config/app-config";
import connectionDatabase from "./database/db";

import authAdminRoutes from "./routes/admin/authAdmin.route";
import adminRoutes from "./routes/admin/admin.route";
import { errorHandler } from "./middlewares/globalError";
import authStudentRoutes from "./routes/student/authStudent.route";
import studentRoutes from "./routes/student/student.route";
import passport from "passport";
import { setupJwtStrategy } from "./shared/strategies/jwt.strategy";
import { asyncHandler } from "./middlewares/asyncHandler";
import { HTTPSTATUS } from "./config/http-config";

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: config.APP_ORIGIN,
    credentials: true,
  })
);

app.use(passport.initialize());
setupJwtStrategy(passport);

app.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    res.status(HTTPSTATUS.OK).json({
      status: "success",
      message: "Welcome to the Student Management System API",
    });
  })
);

app.use("/api/admin/auth", authAdminRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/students/auth", authStudentRoutes);
app.use("/api/students", studentRoutes);

app.use(errorHandler);

const PORT = config.PORT;
app.listen(PORT, async () => {
  await connectionDatabase();
  console.log(`Server is running on port ${PORT}`);
});
