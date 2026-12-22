import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Setting.css";
import axios from "axios";
import { useTranslation } from "react-i18next";

const Settings = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      alert(t("Fill All Password Fields"));
      return;
    }

    if (newPassword !== confirmPassword) {
      alert(t("Password Mismatch"));
      return;
    }

    if (newPassword.length < 6) {
      alert(t("Password MinLength"));
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        "https://subflow-backend-jjsk.onrender.com/api/users/update-password",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(response.data.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error) {
      console.log("Update Password error:", error);
      alert(
        error.response?.data?.message ||
        t("Update Password Error")
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="settings-page">

      {/* HEADER */}
      <div className="settings-header">
        <div>
          <h1>{t("settings")}</h1>
          <p>{t("Manage Account Preferences")}</p>
        </div>

        <button
          className="back-profile-btn"
          onClick={() => navigate("/profile")}
        >
          ← {t("backToProfile")}
        </button>
      </div>

      <div className="settings-container">

        {/* CHANGE PASSWORD */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">🔐</div>
            <div>
              <h2>{t("Change Password")}</h2>
              <p>{t("Update Account Password")}</p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword}>
            <div className="setting-field">
              <label>{t("Current Password")}</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder={t("enterCurrentPassword")}
                />

                <button
                  type="button"
                  className="show-password-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? t("hide") : t("show")}
                </button>
              </div>
            </div>

            <div className="account-info-grid">
              <div className="setting-field">
                <label>{t("New Password")}</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder={t("enterNewPassword")}
                />
              </div>

              <div className="setting-field">
                <label>{t("Confirm NewPassword")}</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder={t("confirmNewPassword")}
                />
              </div>
            </div>

            <button
              type="submit"
              className="update-password-btn"
            >
              {t("Update Password")}
            </button>
          </form>
        </div>

        {/* NOTIFICATIONS */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">🔔</div>
            <div>
              <h2>{t("Notifications")}</h2>
              <p>{t("Control Notifications")}</p>
            </div>
          </div>

          <div className="setting-option">
            <div>
              <h3>{t("Push Notifications")}</h3>
              <p>{t("Receive Account Notifications")}</p>
            </div>

            <label className="switch">
              <input
                type="checkbox"
                checked={notifications}
                onChange={() => setNotifications((prev) => !prev)}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div className="setting-option">
            <div>
              <h3>{t("Email Updates")}</h3>
              <p>{t("Receive Email Updates")}</p>
            </div>

            <label className="switch">
              <input
                type="checkbox"
                checked={emailUpdates}
                onChange={() => setEmailUpdates((prev) => !prev)}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>

        {/* SUBSCRIPTION & BILLING */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">💳</div>
            <div>
              <h2>{t("Subscription Billing")}</h2>
              <p>{t("Manage Subscription Payment")}</p>
            </div>
          </div>

          <div className="settings-actions">
            <button
              type="button"
              className="settings-action-btn"
              onClick={() => navigate("/my")}
            >
              <span>📋</span>
              <div>
                <strong>{t("My Subscription")}</strong>
                <small>{t("View Plan PaymentHistory")}</small>
              </div>
            </button>

            <button
              type="button"
              className="settings-action-btn"
              onClick={() => navigate("/s/Silver/199")}
            >
              <span>⭐</span>
              <div>
                <strong>{t("Upgrade Plan")}</strong>
                <small>{t("Explore PremiumPlans")}</small>
              </div>
            </button>
          </div>
        </div>

        {/* LOGOUT */}
        <div className="danger-card">
          <div>
            <h2>{t("logout")}</h2>
            <p>{t("Sign Out Account")}</p>
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            {t("logout")}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Settings;
