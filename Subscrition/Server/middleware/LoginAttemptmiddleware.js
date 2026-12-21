
import { saveFailedLogin } from "../controller/SecurityController.js";

const loginAttemptMiddleware = (req, res, next) => {
    const originalJson = res.json;

    res.json = async function (data) {
        if (res.statusCode === 401) {
            try {
                await saveFailedLogin(req, user);
            } catch (error) {
                console.error("Failed Login History Error:", error);
            }
        }

        return originalJson.call(this, data);
    };

    next();
};

export default loginAttemptMiddleware;
