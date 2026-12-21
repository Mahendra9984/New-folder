
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        // Login / Forgot Password OTP
        otp: {
            type: String,
            default: null
        },

        otpExpire: {
            type: Date,
            default: null
        },

        // User Details
        phone: {
            type: String,
            default: ""
        },

        address: {
            type: String,
            default: ""
        },

        profilephoto: {
            type: String,
            default: ""
        },

        // Current Selected Language
        language: {
            type: String,
            enum: ["en", "es", "hi", "pt", "zh", "fr"],
            default: "en"
        },

        // Language Verification OTP
        languageOtpHash: {
            type: String,
            default: null
        },

        languageOtpExpire: {
            type: Date,
            default: null
        },

        pendingLanguage: {
            type: String,
            enum: ["en", "es", "hi", "pt", "zh", "fr", null],
            default: null
        },

        // Reputation
        reputation: {
            type: Number,
            default: 0,
            min: 0
        },

        profileCompletionRewardClaimed: {
            type: Boolean,
            default: false
        },

        // User Role
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
