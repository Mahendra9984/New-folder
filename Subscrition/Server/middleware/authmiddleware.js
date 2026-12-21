import jwt from "jsonwebtoken";
import Security from "../models/securitydashboard.js";

export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized, token is missing"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check session ID
        if (!decoded.sessionId) {
            return res.status(401).json({
                success: false,
                message: "Session information missing. Please login again."
            });
        }

        // Check session in database
        const session = await Security.findOne({
            _id: decoded.sessionId,
            userId: decoded.id,
            status: "success",
            Active_Session: "active"
        });

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session has been logged out or is invalid"
            });
        }

        req.user = decoded.id;
        req.sessionId = decoded.sessionId;

        next();

    } catch (error) {
        console.log("AUTH MIDDLEWARE ERROR:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid, expired, or revoked token"
        });
    }
};
