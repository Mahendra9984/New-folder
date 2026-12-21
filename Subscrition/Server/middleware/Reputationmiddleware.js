import User from "../models/User.js";

export const requireReputation = (minimum) => {
    return async (req, res, next) => {
        try {
            const user = await User.findById(req.user).select("reputation");

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            if (user.reputation < minimum) {
                return res.status(403).json({
                    success: false,
                    message: `You need at least ${minimum} reputation points`,
                    currentReputation: user.reputation,
                    requiredReputation: minimum
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    };
};
