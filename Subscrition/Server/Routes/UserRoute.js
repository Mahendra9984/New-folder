
import express from "express";

import {
    registerUser,
    loginUser,
    sendOtp,
    verifyOtp,
    updateProfile,
    getProfile,
    updatePassword,
    LnaguageOtp,
    verifyLanguageOtp,
    resendLanguageOtp
} from "../controller/userController.js";

import {
    resetPassword,
    sendResetOTP,
    verifyOtp as verifyResetOtp
} from "../controller/forgetcontroller.js";

import { protect } from "../middleware/authmiddleware.js";

import {
    activeSession,
    getLoginHistory,
    getSuspiciousLogin,
    logoutsession,
    TrustedDevice,
    getTrustedDevices,
    untrustDevice
} from "../controller/SecurityController.js";

import loginAttemptMiddleware from "../middleware/LoginAttemptmiddleware.js";

const router = express.Router();

// AUTHENTICATION
router.post("/register", registerUser);
router.post("/login", loginAttemptMiddleware, loginUser);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

// FORGOT PASSWORD
router.post("/forgot-password", sendResetOTP);
router.post("/verify-reset-otp", verifyResetOtp);
router.put("/reset-password", resetPassword);

// PROFILE
router.get("/getProfile", protect, getProfile);
router.put("/updateProfile", protect, updateProfile);
router.put("/update-password", protect, updatePassword);

// LANGUAGE EMAIL OTP
router.post("/language-otp", protect, LnaguageOtp);
router.post("/verify-language-otp", protect, verifyLanguageOtp);
router.post("/resend-language-otp", protect, resendLanguageOtp);

// LOGIN SECURITY
router.get("/login-history", protect, getLoginHistory);
router.get("/active-session", protect, activeSession);
router.put("/logout-session/:sessionId", protect, logoutsession);
router.get("/suspicious-login", protect, getSuspiciousLogin);

// TRUSTED DEVICES
router.get("/trusted-devices", protect, getTrustedDevices);
router.put("/trusted-device", protect, TrustedDevice);
router.put("/untrust-device/:deviceId", protect, untrustDevice);

export default router;
