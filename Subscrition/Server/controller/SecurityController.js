
import axios from "axios";
import Security from "../models/securitydashboard.js";

// ==========================================
// 1. LOGIN HISTORY SAVE KARNA
// ==========================================

const saveLoginHistory = async (req, user) => {
    try {
        const ipgeo = process.env.IP_GEO;

        let location = "Not Available";
        let ipAddress = req.ip;

        try {
            const response = await axios.get(
                "https://api.ipgeolocation.io/ipgeo",
                {
                    params: { apiKey: ipgeo },
                    timeout: 5000
                }
            );

            const data = response.data;

            location = [
                data.city,
                data.state_prov,
                data.country_name
            ].filter(Boolean).join(",") || "Not Available";

            ipAddress = data.ip || req.ip;

        } catch (error) {
            console.log("IP GEO LOCATION SERVER ERROR:", error.message);
        }

        const userAgent = req.headers["user-agent"] || "Unknown";

        // Operating System
        const operatingSystem = userAgent.includes("Windows")
            ? "Windows"
            : userAgent.includes("Mac OS") || userAgent.includes("Macintosh")
                ? "macOS"
                : userAgent.includes("Android")
                    ? "Android"
                    : userAgent.includes("iPhone")
                        ? "iOS"
                        : userAgent.includes("Linux")
                            ? "Linux"
                            : "Unknown";

        // Device
        const device = userAgent.includes("Mobile")
            ? "Mobile"
            : userAgent.includes("Tablet")
                ? "Tablet"
                : userAgent.includes("Windows") ||
                    userAgent.includes("Macintosh") ||
                    userAgent.includes("Linux")
                    ? "Desktop"
                    : "Unknown";

        // Browser
        const browser = userAgent.includes("Edg")
            ? "Microsoft Edge"
            : userAgent.includes("Chrome")
                ? "Google Chrome"
                : userAgent.includes("Firefox")
                    ? "Mozilla Firefox"
                    : userAgent.includes("Safari")
                        ? "Safari"
                        : "Unknown";

        // Device ID from frontend
        const deviceId = req.headers["x-device-id"] || "";

        const loginHistory = new Security({
            userId: user._id,
            email: user.email,
            ipAddress,
            location,
            device,
            browser,
            operatingSystem,
            deviceId,
            deviceName: `${operatingSystem} ${device}`,
            loginTime: new Date(),
            status: "success",
            Active_Session: "active",
            isTrusted: false,
            trustedAt: null,
            TrustedDevice: "Not Trusted"
        });

        await loginHistory.save();

        return loginHistory;

    } catch (error) {
        throw error;
    }
};


// ==========================================
// 2. LOGIN HISTORY FETCH KARNA
// ==========================================

const getLoginHistory = async (req, res) => {
    try {
        const history = await Security.find({
            userId: req.user
        }).sort({ loginTime: -1 });

        return res.status(200).json({
            success: true,
            message: history.length
                ? "Login history fetched successfully"
                : "Login history not found",
            history
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// 3. FAILED LOGIN SAVE KARNA
// ==========================================

const saveFailedLogin = async (req, user) => {
    try {
        const email = user.email.trim().toLowerCase();

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const nextDay = new Date(startOfDay);
        nextDay.setDate(nextDay.getDate() + 1);

        const failedAttempts = await Security.countDocuments({
            email,
            status: "failed",
            loginTime: {
                $gte: startOfDay,
                $lt: nextDay
            }
        });

        const totalAttempt = failedAttempts + 1;
        const isSuspicious = totalAttempt >= 5;

        const alertMessage = isSuspicious
            ? "Security Alert: Multiple failed Login"
            : "";

        const failedLogin = await Security.create({
            userId: user._id,
            email,
            ipAddress: req.ip,
            device: req.headers["user-agent"] || "Unknown",
            loginTime: new Date(),
            status: "failed",
            failedAttempts: totalAttempt,
            isSuspicious,
            alertMessage
        });
        console.log("FAILED LOGIN DEBUG:", {
            email,
            userId: user._id,
            totalAttempt,
            isSuspicious
        });
        return failedLogin;

    } catch (error) {
        throw error;
    }
};


// ==========================================
// 4. ACTIVE SESSIONS FETCH KARNA
// ==========================================

const activeSession = async (req, res) => {
    try {
        const userId = req.user;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User id not found"
            });
        }

        const sessions = await Security.find({
            userId,
            status: "success",
            Active_Session: "active"
        }).sort({ loginTime: -1 });

        return res.status(200).json({
            success: true,
            message: "Active sessions fetched successfully",
            sessions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// 5. LOGOUT SESSION
// ==========================================

const logoutsession = async (req, res) => {
    try {
        const userId = req.user;
        const { sessionId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User id not found"
            });
        }

        const session = await Security.findOneAndUpdate(
            {
                _id: sessionId,
                userId,
                Active_Session: "active",
                status: "success"
            },
            {
                $set: {
                    Active_Session: "inactive",
                    logoutTime: new Date()
                }
            }
        );

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Session id not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Session logged out successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// 6. SUSPICIOUS LOGIN FETCH KARNA
// ==========================================

const getSuspiciousLogin = async (req, res) => {
    try {
        const suspicious = await Security.find({
            userId: req.user,
            isSuspicious: true
        }).sort({ loginTime: -1 });

        return res.status(200).json({
            success: true,
            message: "Suspicious login records fetched successfully",
            suspiciousLogins: suspicious
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// 7. TRUST DEVICE
// ==========================================

const TrustedDevice = async (req, res) => {
    try {
        const userId = req.user;
        const { deviceId } = req.body;

        if (!deviceId) {
            return res.status(400).json({
                success: false,
                message: "Device ID is required"
            });
        }

        const device = await Security.findOne({
            userId,
            deviceId,
            status: "success"
        });

        if (!device) {
            return res.status(404).json({
                success: false,
                message: "Device not found"
            });
        }

        await Security.updateMany(
            {
                userId,
                deviceId,
                status: "success"
            },
            {
                $set: {
                    isTrusted: true,
                    trustedAt: new Date(),
                    TrustedDevice: "Trusted"
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Device trusted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// 8. GET TRUSTED DEVICES
// ==========================================

const getTrustedDevices = async (req, res) => {
    try {
        const devices = await Security.aggregate([
            {
                $match: {
                    userId: new Security.base.Types.ObjectId(req.user),
                    isTrusted: true,
                    status: "success",
                    deviceId: { $ne: "" }
                }
            },
            {
                $sort: { trustedAt: -1 }
            },
            {
                $group: {
                    _id: "$deviceId",
                    deviceName: { $first: "$deviceName" },
                    browser: { $first: "$browser" },
                    operatingSystem: { $first: "$operatingSystem" },
                    location: { $first: "$location" },
                    ipAddress: { $first: "$ipAddress" },
                    trustedAt: { $first: "$trustedAt" }
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            message: "Trusted devices fetched successfully",
            devices
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// 9. UNTRUST DEVICE
// ==========================================

const untrustDevice = async (req, res) => {
    try {
        const userId = req.user;
        const { deviceId } = req.params;

        if (!deviceId) {
            return res.status(400).json({
                success: false,
                message: "Device ID is required"
            });
        }

        const result = await Security.updateMany(
            {
                userId,
                deviceId,
                isTrusted: true
            },
            {
                $set: {
                    isTrusted: false,
                    trustedAt: null,
                    TrustedDevice: "Not Trusted"
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Trusted device not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Device removed from trusted devices"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

export {
    saveLoginHistory,
    getLoginHistory,
    saveFailedLogin,
    activeSession,
    logoutsession,
    getSuspiciousLogin,
    TrustedDevice,
    getTrustedDevices,
    untrustDevice
};
