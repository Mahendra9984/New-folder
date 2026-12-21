import "dotenv/config";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import crypto from "crypto";
import { saveLoginHistory , saveFailedLogin} from "./SecurityController.js";
// ================= EMAIL TRANSPORTER =================

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Check email configuration
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("❌ EMAIL_USER or EMAIL_PASS is missing in .env");
} else {
    console.log("✅ Email credentials loaded");
}

// ================= REGISTER =================

const registerUser = async (req, res) => {
    try {
        console.log("REGISTER BODY:", req.body);

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword
        });

        console.log("USER CREATED:", user._id);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Registration failed"
        });
    }
};

// ================= SEND OTP FOR LOGIN =================

const sendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        // Check email credentials
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.error("❌ EMAIL credentials are missing");

            return res.status(500).json({
                success: false,
                message: "Email configuration is missing"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Generate 6 digit OTP
        const otp = Math.floor(
            100000 + Math.random() * 900000
        );

        console.log("LOGIN OTP:", otp);

        user.otp = otp.toString();

        // OTP valid for 2 minutes
        user.otpExpire = new Date(
            Date.now() + 2 * 60 * 1000
        );

        await user.save();

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: cleanEmail,
            subject: "Your Login OTP",
            text: `Your OTP is ${ otp }. It is valid for 2 minutes.`
        });

        console.log("✅ OTP EMAIL SENT TO:", cleanEmail);

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });

    } catch (error) {
        console.error("SEND OTP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send OTP"
        });
    }
};

// ================= LOGIN =================

const loginUser = async (req, res) => {
    try {
        const { email, password, otp } = req.body;

        if (!email || !password || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email, password and OTP are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Password check
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            await saveFailedLogin(req, user);
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        // OTP check
        if (!user.otp || user.otp !== otp.toString()) {
            return res.status(401).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // OTP expiry check
        if (
            !user.otpExpire ||
            user.otpExpire < new Date()
        ) {
            return res.status(401).json({
                success: false,
                message: "OTP expired"
            });
        }

        // Clear OTP after successful login
        user.otp = undefined;
        user.otpExpire = undefined;

        await user.save();
        const loginHistory = await saveLoginHistory(req, user);

        // JWT token
        const token = jwt.sign(
            {
                id: user._id,
                sessionId: loginHistory._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Login server error"
        });
    }
};

// ================= VERIFY OTP =================

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.otp || user.otp !== otp.toString()) {
            return res.status(401).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        if (
            !user.otpExpire ||
            user.otpExpire < new Date()
        ) {
            return res.status(401).json({
                success: false,
                message: "OTP expired"
            });
        }

        user.otp = undefined;
        user.otpExpire = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully"
        });

    } catch (error) {
        console.error("VERIFY OTP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// arrow function
// try block
// email aur otp  lo req.bidy se
// email aur otp n mile to 400 chlao

// for btao ki email humare sare lowercase mew rhenge
// fir existing email check kro ki hai y nhi
// ab check ki agr user n mile to 404 chlao
//!user.otp || user.otp !== otp.toString() agr tp n match kre to ye chlao
// agr otp expire  ho jaye to !user.otpExpire user.otpExpire < new Date() 401 chlao
// db me save kro aur eske bdd successfull response chla do

// ================= PROFILE =================

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user)
            .select(
                "-password -otp -otpExpire -languageOtpHash -languageOtpExpire -pendingLanguage"
            );
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("GET PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// ================= UPDATE PROFILE =================

const updateProfile = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            address,
            profilephoto
        } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: cleanEmail,
            _id: { $ne: req.user }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already exists"
            });
        }

        const user = await User.findById(req.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.name = cleanName;
        user.email = cleanEmail;
        user.phone = phone || "";
        user.address = address || "";
        user.profilephoto = profilephoto || "";

        await user.save();

        // Check profile completion
        const isProfileComplete =
            user.name &&
            user.email &&
            user.phone &&
            user.address &&
            user.profilephoto;

        let rewardMessage = "";

        if (isProfileComplete && !user.profileCompletionRewardClaimed) {

            const rewardedUser = await User.findOneAndUpdate(
                {
                    _id: req.user,
                    profileCompletionRewardClaimed: false
                },
                {
                    $set: { profileCompletionRewardClaimed: true },
                    $inc: { reputation: 10 }
                },
                { new: true }
            );

            if (rewardedUser) {
                rewardMessage = " +10 reputation earned!";
            }
        }

        const updatedUser = await User.findById(req.user)
            .select("-password -otp -otpExpire");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully" + rewardMessage,
            user: updatedUser
        });

    } catch (error) {
        console.error("UPDATE PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Update profile server error"
        });
    }
};

// ================= UPDATE PASSWORD =================

const updatePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const user = await User.findById(req.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Current password check
        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );

        user.password = hashedPassword;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (error) {
        console.error("UPDATE PASSWORD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Update password server error"
        });
    }
};
// for language 

// ================= LANGUAGE OTP =================


// ================= LANGUAGE OTP =================

const allowedLanguage = ["en", "es", "hi", "pt", "zh", "fr"];

// Generate and send language OTP
const sendLanguageEmailOtp = async (user, language) => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "SubFlow Language Verification OTP",
        text: `Your SubFlow language verification OTP is ${otp}. It is valid for 5 minutes. Do not share this OTP with anyone.`,
        html: `
            <div style="font-family:Arial,sans-serif;padding:20px">
                <h2>SubFlow Language Verification</h2>
                <p>Your verification OTP is:</p>
                <h1 style="letter-spacing:5px">${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
                <p>Please do not share this OTP with anyone.</p>
            </div>
        `
    });

    user.languageOtpHash = otpHash;
    user.languageOtpExpire = new Date(Date.now() + 5 * 60 * 1000);
    user.pendingLanguage = language;

    await user.save();
};

// ================= SEND LANGUAGE OTP =================

const LnaguageOtp = async (req, res) => {
    try {
        const { language } = req.body;

        if (!allowedLanguage.includes(language)) {
            return res.status(400).json({
                success: false,
                message: "Invalid language"
            });
        }

        const user = await User.findById(req.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.email) {
            return res.status(400).json({
                success: false,
                message: "Registered email not found"
            });
        }

        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            return res.status(500).json({
                success: false,
                message: "Email configuration is missing"
            });
        }

        if (user.language === language) {
            return res.status(400).json({
                success: false,
                message: "This language is already selected"
            });
        }

        await sendLanguageEmailOtp(user, language);

        return res.status(200).json({
            success: true,
            message: "Language verification OTP sent to your email"
        });

    } catch (error) {
        console.error("LANGUAGE OTP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send language OTP"
        });
    }
};

// ================= VERIFY LANGUAGE OTP =================

const verifyLanguageOtp = async (req, res) => {
    try {
        const { otp } = req.body;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: "OTP is required"
            });
        }

        const user = await User.findById(req.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (
            !user.languageOtpHash ||
            !user.pendingLanguage ||
            !user.languageOtpExpire
        ) {
            return res.status(400).json({
                success: false,
                message: "Please request a language OTP first"
            });
        }

        if (user.languageOtpExpire < new Date()) {
            user.languageOtpHash = null;
            user.languageOtpExpire = null;
            user.pendingLanguage = null;

            await user.save();

            return res.status(401).json({
                success: false,
                message: "OTP expired. Please request a new OTP"
            });
        }

        const enteredOtpHash = crypto
            .createHash("sha256")
            .update(otp.toString())
            .digest("hex");

        if (enteredOtpHash !== user.languageOtpHash) {
            return res.status(401).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        const selectedLanguage = user.pendingLanguage;

        if (!allowedLanguage.includes(selectedLanguage)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pending language"
            });
        }

        // Update language after successful OTP verification
        user.language = selectedLanguage;

        // Clear OTP details
        user.languageOtpHash = null;
        user.languageOtpExpire = null;
        user.pendingLanguage = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Language updated successfully",
            language: user.language
        });

    } catch (error) {
        console.error("VERIFY LANGUAGE OTP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify language OTP"
        });
    }
};

// ================= RESEND LANGUAGE OTP =================

const resendLanguageOtp = async (req, res) => {
    try {
        const user = await User.findById(req.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.email) {
            return res.status(400).json({
                success: false,
                message: "Registered email not found"
            });
        }

        if (!user.pendingLanguage) {
            return res.status(400).json({
                success: false,
                message: "Please select a language first"
            });
        }

        if (!allowedLanguage.includes(user.pendingLanguage)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pending language"
            });
        }

        await sendLanguageEmailOtp(user, user.pendingLanguage);

        return res.status(200).json({
            success: true,
            message: "New language OTP sent successfully"
        });

    } catch (error) {
        console.error("RESEND LANGUAGE OTP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to resend language OTP"
        });
    }
};

// ================= EXPORT =================

export {
    registerUser,
    loginUser,
    sendOtp,
    verifyOtp,
    getProfile,
    updateProfile,
    updatePassword,
    LnaguageOtp,
    verifyLanguageOtp,
    resendLanguageOtp
};
