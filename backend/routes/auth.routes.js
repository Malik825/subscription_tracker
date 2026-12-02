import Router from "express";
import {
  registerUser,
  loginUser,
  verifyEmail,
  logoutUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authRateLimiter, sessionRateLimiter } from "../config/rateLimiter.js";

const authRouter = Router();

authRouter.post("/signup", authRateLimiter, registerUser);
authRouter.post("/login", authRateLimiter, loginUser);
authRouter.post("/verify-email", authRateLimiter, verifyEmail);
authRouter.post("/logout", sessionRateLimiter, logoutUser);
authRouter.post("/forgot-password", authRateLimiter, forgotPassword);
authRouter.post("/reset-password", authRateLimiter, resetPassword);
authRouter.get("/me", sessionRateLimiter, authMiddleware, getCurrentUser);

export default authRouter;
