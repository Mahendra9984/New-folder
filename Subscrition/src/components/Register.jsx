```jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./Register.css";

const Register = ({ onClose, onLogin }) => {

    const { t } = useTranslation();
    const navigate = useNavigate();

    // ================= STATE MANAGEMENT =================

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);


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

            const response = await axios.post(
                "https://subflow-backend-jjsk.onrender.com/api/users/register",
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

            console.error("REGISTER ERROR:", error);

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


    // ================= COMPONENT UI =================

    return (

        <div className="register-popup-overlay">

            <div className="register-popup">

                {/* CLOSE BUTTON */}

                <button
                    type="button"
                    className="register-close-popup"
                    onClick={onClose}
                >
                    ✕
                </button>


                {/* REGISTER HEADER */}

                <div className="register-header">

                    <div className="register-brand-icon">
                        S
                    </div>

                    <h2>Create Your Account</h2>

                    <p>
                        Join SubFlow and explore a smarter
                        way to manage your subscriptions.
                    </p>

                </div>


                {/* REGISTER FORM */}

                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                >

                    {/* FULL NAME */}

                    <div className="register-field">

                        <label>Full Name</label>

                        <input
                            type="text"
                            placeholder={t("enterName")}
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            required
                        />

                    </div>


                    {/* EMAIL */}

                    <div className="register-field">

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

                    <div className="register-field">

                        <label>Password</label>

                        <div className="register-password-wrapper">

                            <input
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                placeholder={t("createPassword")}
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                minLength={6}
                                required
                            />

                            <button
                                type="button"
                                className="register-password-toggle"
                                onClick={() =>
                                    setShowPassword((prev) => !prev)
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                        <small>
                            Password must contain at least 6 characters.
                        </small>

                    </div>


                    {/* CREATE ACCOUNT BUTTON */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="register-submit-btn"
                    >
                        {loading
                            ? t("registering")
                            : "Create Account"}
                    </button>

                </form>


                {/* LOGIN SECTION */}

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


                {/* SECURITY NOTE */}

                <div className="register-security-note">

                    <span>🔒</span>

                    <p>
                        Your information is protected.
                        Register securely with SubFlow.
                    </p>

                </div>

            </div>

        </div>

    );
};

export default Register;
```
