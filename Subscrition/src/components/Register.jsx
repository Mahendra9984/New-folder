
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./Register.css";

const Register = ({ onClose, onLogin }) => {
    const { t } = useTranslation();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // ================= REGISTER =================

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !email.trim() || !password) {
            alert(t("pleaseFillAllFields"));
            return;
        }

        if (password.length < 6) {
            alert(t("passwordMinimumLength"));
            return;
        }

        try {
            setLoading(true);

            console.log("Sending registration request...");

            const response = await axios.post(
                "http://localhost:5000/api/users/register",
                {
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password
                }
            );

            console.log("REGISTER RESPONSE:", response.data);

            if (response.data.success) {
                alert(t("registrationSuccessful"));

                setName("");
                setEmail("");
                setPassword("");

                // Open Login popup
                if (onLogin) {
                    onLogin();
                } else {
                    navigate("/login");
                }
            } else {
                alert(
                    response.data.message ||
                    t("registrationFailed")
                );
            }

        } catch (error) {
            console.error(
                "REGISTER FRONTEND ERROR:",
                error
            );

            console.error(
                "SERVER RESPONSE:",
                error.response?.data
            );

            alert(
                error.response?.data?.message ||
                t("registrationFailed")
            );

        } finally {
            setLoading(false);
        }
    };

    // ================= LOGIN =================

    const handleLogin = () => {
        if (onLogin) {
            onLogin();
        } else {
            navigate("/login");
        }
    };

    return (
        <div className="register-popup-overlay">

            <div className="register-popup">

                {/* CLOSE */}

                <button
                    type="button"
                    className="register-close-popup"
                    onClick={onClose}
                >
                    ✕
                </button>

                {/* HEADING */}

                <h2>{t("register")}</h2>

                {/* FORM */}

                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                >

                    <input
                        type="text"
                        placeholder={t("enterName")}
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                    />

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
                        placeholder={t("createPassword")}
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="register-submit-btn"
                    >
                        {loading
                            ? t("registering")
                            : t("register")}
                    </button>

                </form>

                {/* LOGIN */}

                <div className="login-switch">

                    <span>
                        {t("alreadyHaveAccount")}
                    </span>

                    <button
                        type="button"
                        onClick={handleLogin}
                    >
                        {t("login")}
                    </button>

                </div>

            </div>

        </div>
    );
};

export default Register;
