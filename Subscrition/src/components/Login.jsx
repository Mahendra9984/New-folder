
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

function Login({ onClose, onRegister }) {
    const { t } = useTranslation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [sentotp, setsentotp] = useState(false);
    const [loading, setloading] = useState(false);

    const navigate = useNavigate();

    // ================= SEND LOGIN OTP =================

    const handleSendOtp = async () => {
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail) {
            alert(t("pleaseEnterEmailFirst"));
            return;
        }

        try {
            setloading(true);

            console.log("Sending login OTP...");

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

            console.log("OTP RESPONSE:", data);

            if (response.ok) {
                setsentotp(true);
                alert(t("otpSentSuccessfully"));
            } else {
                alert(
                    data.message || t("unableToSendOTP")
                );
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

            // Generate or retrieve browser device ID
            const deviceId = getDeviceId();

            console.log("DEVICE ID:", deviceId);
            console.log("Login request sending...");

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

            console.log("LOGIN RESPONSE:", data);

            if (response.ok) {
                localStorage.setItem(
                    "token",
                    data.token
                );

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
                alert(
                    data.message || t("loginFailed")
                );
            }

        } catch (error) {
            console.error("LOGIN ERROR:", error);

            alert(t("unableToConnectToServer"));

        } finally {
            setloading(false);
        }
    };

    return (
        <div className="popup-overlay">

            <div className="login-popup">

                <button
                    type="button"
                    className="close-popup"
                    onClick={onClose}
                >
                    ✕
                </button>

                <h2>{t("login")}</h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="email"
                        placeholder={t("enterYourEmail")}
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                    />

                    <input
                        type="password"
                        placeholder={t("enterYourPassword")}
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                    />

                    <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={loading}
                    >
                        {loading
                            ? t("sending")
                            : t("sendOTP")}
                    </button>

                    {sentotp && (
                        <input
                            type="text"
                            placeholder={t("enterOTPRegisteredEmail")}
                            value={otp}
                            maxLength={6}
                            onChange={(e) =>
                                setOtp(
                                    e.target.value.replace(
                                        /\D/g,
                                        ""
                                    )
                                )
                            }
                        />
                    )}

                    {sentotp && (
                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? t("loggingIn")
                                : t("login")}
                        </button>
                    )}

                </form>

                <div className="register-switch">

                    <span>
                        {t("dontHaveAccount")}
                    </span>

                    <button
                        type="button"
                        onClick={onRegister}
                    >
                        {t("register")}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Login;
