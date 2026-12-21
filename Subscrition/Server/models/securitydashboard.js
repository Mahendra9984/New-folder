
import mongoose from "mongoose";

const SecuritySchema = new mongoose.Schema(
    {
        // ================= USER DETAILS =================

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        email: {
            type: String
        },

        // ================= DEVICE DETAILS =================

        device: {
            type: String
        },

        deviceId: {
            type: String,
            default: ""
        },

        deviceName: {
            type: String,
            default: ""
        },

        browser: {
            type: String
        },

        operatingSystem: {
            type: String
        },

        ipAddress: {
            type: String
        },

        // ================= LOGIN DETAILS =================

        loginTime: {
            type: Date,
            default: Date.now
        },

        Active_Session: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["success", "failed"],
            default: "success"
        },

        Device: {
            type: String,
            default: ""
        },

        // ================= TRUSTED DEVICE =================

        TrustedDevice: {
            type: String,
            default: ""
        },

        isTrusted: {
            type: Boolean,
            default: false
        },

        trustedAt: {
            type: Date,
            default: null
        },

        // ================= FAILED LOGIN =================

        failedAttempts: {
            type: Number,
            default: 0
        },

        alertMessage: {
            type: String,
            default: ""
        },

        // ================= LOGOUT DETAILS =================

        logoutTime: {
            type: Date,
            default: null
        },

        // ================= LOCATION =================

        location: {
            type: String,
            default: "Not Available"
        },

        // ================= SUSPICIOUS LOGIN =================

        isSuspicious: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Security = mongoose.model(
    "Security",
    SecuritySchema
);

export default Security;
