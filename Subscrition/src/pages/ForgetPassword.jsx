import React, { useState } from "react";
import "./ForgotPassword.css";
import Sidebar from "./Sidebar.jsx";
import { useTranslation } from "react-i18next";

const ForgetPassword = () => {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [showOtp, setShowOtp] = useState(false);
  const [showReset, setShowReset] = useState(false);

  // =========================
  // SEND OTP
  // =========================

  const handleSendOTP = async () => {
    const response = await fetch(
      "https://subflow-backend-jjsk.onrender.com/api/users/forgot-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      }
    );

    const data = await response.json();

    console.log(data);

    if (data.success) {
      setShowOtp(true);
    }
  };

  // =========================
  // VERIFY OTP
  // =========================

  const handleVerifyOTP = async () => {
    const response = await fetch(
      "https://subflow-backend-jjsk.onrender.com/api/users/verify-reset-otp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          otp
        })
      }
    );

    const data = await response.json();

    console.log(data);

    if (data.success) {
      setShowReset(true);
    }
  };

  // =========================
  // RESET PASSWORD
  // =========================

  const handleResetPassword = async () => {
    const response = await fetch(
      "https://subflow-backend-jjsk.onrender.com/api/users/reset-password",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          otp,
          newPassword
        })
      }
    );

    const data = await response.json();

    console.log(data);

    if (data.success) {
      alert(t("passwordResetSuccessfully"));
    }
  };

  return (
    <>
      <div className="f">

        <h2>{t("forgetYourPassword")}</h2>

        <div className="f1">

          <h2>{t("enterYourEmailAddress")}</h2>

          <div className="s">
            <input
              type="text"
              placeholder={t("enterYourEmail")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <span className="o">
            <button onClick={handleSendOTP}>
              {t("sendOTP")}
            </button>
          </span>

          {showOtp && (
            <div>
              <input
                type="text"
                placeholder={t("enterOTP")}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />

              <button onClick={handleVerifyOTP}>
                {t("verifyOTP")}
              </button>
            </div>
          )}

          {showReset && (
            <div>
              <input
                type="password"
                placeholder={t("enterNewPassword")}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <button onClick={handleResetPassword}>
                {t("resetPassword")}
              </button>
            </div>
          )}

        </div>

      </div>

      <div className="l">
        <Sidebar />
      </div>
    </>
  );
};

export default ForgetPassword;
