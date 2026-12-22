import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./Login.css";
import Button from "./Button";

// ================= DEVICE ID GENERATION =================

const getDeviceId = () => {
    let deviceId = localStorage.getItem("deviceId");

    if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem("deviceId", deviceId);
    }

    return deviceId;
};

// ================= LOGIN COMPONENT =================

function Login({ onClose, onRegister }) {

    const { t } = useTranslation();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");

    const [sentotp, setsentotp] = useState(false);
    const [loading, setloading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // ================= SEND LOGIN OTP =================

    const handleSendOtp = async () => {

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail) {
            alert(t("pleaseEnterEmailFirst"));
            return;
        }

        try {
            setloading(true);

            const response = await fetch(
                "https://subflow-backend-jjsk.onrender.com/api/users/send-otp",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: cleanEmail
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setsentotp(true);
                alert(t("otpSentSuccessfully"));
            } else {
                alert(data.message || t("unableToSendOTP"));
            }

        } catch (error) {
            console.error("SEND OTP ERROR:", error);
            alert(t("serverConnectionError"));

        } finally {
            setloading(false);
        }
    };

    // ================= LOGIN =================

    const handleSubmit = async (e) => {

        e.preventDefault();

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail || !password || !otp) {
            alert(t("pleaseFillAllFields"));
            return;
        }

        try {
            setloading(true);

            const deviceId = getDeviceId();

            const response = await fetch(
                "https://subflow-backend-jjsk.onrender.com/api/users/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-device-id": deviceId
                    },
                    body: JSON.stringify({
                        email: cleanEmail,
                        password,
                        otp: otp.trim()
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {

                localStorage.setItem("token", data.token);

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                alert(t("loginSuccessfully"));

                if (onClose) {
                    onClose();
                }

                navigate("/");

            } else {
                alert(data.message || t("loginFailed"));
            }

        } catch (error) {
            console.error("LOGIN ERROR:", error);
            alert(t("unableToConnectToServer"));

        } finally {
            setloading(false);
        }
    };

    // ================= FORGOT PASSWORD =================

    const handleForgotPassword = () => {

        if (onClose) {
            onClose();
        }

        navigate("/forgot-password");
    };

    // ================= COMPONENT UI =================

    return (

        <div className="popup-overlay">

            <div className="login-popup">

                {/* CLOSE BUTTON */}

                <button
                    type="button"
                    className="close-popup"
                    onClick={onClose}
                >
                    ✕
                </button>


                {/* LOGIN HEADER */}

                <div className="login-header">

                    <div className="login-brand-icon">
                        S
                    </div>

                    <h2>
                        Welcome Back!
                    </h2>

                    <p>
                        Sign in to your SubFlow account
                        and continue your journey.
                    </p>

                </div>


                {/* LOGIN FORM */}

                <form onSubmit={handleSubmit}>

                    {/* EMAIL */}

                    <div className="login-field">

                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder={t("enterYourEmail")}
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                    </div>


                    {/* PASSWORD */}

                    <div className="login-field">

                        <label>Password</label>

                        <div className="login-password-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder={t("enterYourPassword")}
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword((prev) => !prev)
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>


                        {/* FORGOT PASSWORD */}

                        <div className="forgot-password-row">

                            <button
                                type="button"
                                className="forgot-password-btn"
                                onClick={handleForgotPassword}
                            >
                                Forgot Password?
                            </button>

                        </div>

                    </div>


                    {/* SEND OTP */}

                    <button
                        type="button"
                        className="send-otp-btn"
                        onClick={handleSendOtp}
                        disabled={loading}
                    >
                        {loading
                            ? t("sending")
                            : t("sendOTP")}
                    </button>


                    {/* OTP FIELD */}

                    {sentotp && (

                        <div className="login-field otp-field">

                            <label>
                                Email Verification OTP
                            </label>

                            <input
                                type="text"
                                placeholder={t("enterOTPRegisteredEmail")}
                                value={otp}
                                maxLength={6}
                                onChange={(e) =>
                                    setOtp(
                                        e.target.value.replace(/\D/g, "")
                                    )
                                }
                                required
                            />

                            <small>
                                Enter the verification code sent
                                to your registered email.
                            </small>

                        </div>

                    )}


                    {/* LOGIN BUTTON */}

                    {sentotp && (

                        <button
                            type="submit"
                            className="login-submit-btn"
                            disabled={loading}
                        >
                            {loading
                                ? t("loggingIn")
                                : t("login")}
                        </button>

                    )}

                </form>


                {/* REGISTER SECTION */}

                <div className="register-switch">

                    <span>
                        Don't have an account?
                    </span>

                    <button
                        type="button"
                        className="register-btn"
                        onClick={onRegister}
                    >
                        Create Account
                    </button>

                </div>


                {/* SECURITY INFORMATION */}

                <div className="login-security-note">

                    <span>🔒</span>

                    <p>
                        Your account and login information
                        are protected with secure verification.
                    </p>

                </div>

            </div>

        </div>

    );
}

export default Login;
