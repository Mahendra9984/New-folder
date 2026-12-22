import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "./Profile.css";

const Profile = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [user, setUser] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [loading, setLoading] = useState(true);

    // =========================
    // GET USER + SUBSCRIPTION
    // =========================
    useEffect(() => {
        const getProfileData = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/");
                    return;
                }

                // =========================
                // GET PROFILE
                // =========================
                const profileResponse = await axios.get(
                    "https://subflow-backend-jjsk.onrender.com/api/users/getProfile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log(
                    "PROFILE RESPONSE:",
                    profileResponse.data
                );

                if (profileResponse.data.success) {
                    const userData = profileResponse.data.user;

                    setUser(userData);

                    // Latest user data localStorage me save
                    localStorage.setItem(
                        "user",
                        JSON.stringify(userData)
                    );
                }

                // =========================
                // GET SUBSCRIPTION
                // =========================
                try {
                    const subscriptionResponse = await axios.get(
                        "https://subflow-backend-jjsk.onrender.com/api/subscription/my-subscription",
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    console.log(
                        "SUBSCRIPTION RESPONSE:",
                        subscriptionResponse.data
                    );

                    if (
                        subscriptionResponse.data.success &&
                        subscriptionResponse.data.subscription
                    ) {
                        setSubscription(
                            subscriptionResponse.data.subscription
                        );
                    } else {
                        setSubscription(null);
                    }
                } catch (subscriptionError) {
                    console.log(
                        "SUBSCRIPTION ERROR:",
                        subscriptionError.response?.data ||
                        subscriptionError.message
                    );

                    setSubscription(null);
                }
            } catch (error) {
                console.error(
                    "PROFILE DATA ERROR:",
                    error.response?.data || error.message
                );

                // Token invalid/expired
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/");
                    return;
                }
            } finally {
                setLoading(false);
            }
        };

        getProfileData();
    }, [navigate]);

    // =========================
    // LOGOUT
    // =========================
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/");
    };

    // =========================
    // PROFILE LETTER
    // =========================
    const getInitial = () => {
        const name = user?.name?.trim();

        if (name) {
            return name.charAt(0).toUpperCase();
        }

        return "U";
    };

    // =========================
    // FORMAT DATE
    // =========================
    const formatDate = (date) => {
        if (!date) {
            return t("notAvailable");
        }

        return new Date(date).toLocaleDateString(
            t("dateLocale"),
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    // =========================
    // LOADING
    // =========================
    if (loading) {
        return (
            <div className="profile-loading">
                {t("loadingProfile")}
            </div>
        );
    }

    // =========================
    // PROFILE PAGE
    // =========================
    return (
        <div className="profile-page">

            {/* PROFILE HEADER */}
            <div className="profile-header">

                <div className="profile-avatar">
                    {getInitial()}
                </div>

                <div className="profile-info">

                    <h1>
                        {user?.name || t("user")}
                    </h1>

                    <p>
                        {user?.email || t("noEmailAvailable")}
                    </p>

                    <span className="member-text">
                        {t("subFlowMember")}
                    </span>

                </div>
            </div>

            {/* PROFILE ACTIONS */}
            <div className="profile-actions">

                <button
                    onClick={() => navigate("/my")}
                    className="profile-btn subscription-btn"
                >
                    {t("mySubscription")}
                </button>

                <button
                    onClick={() => navigate("/settings")}
                    className="profile-btn settings-btn"
                >
                    {t("settings")}
                </button>

                <button
                    onClick={handleLogout}
                    className="profile-btn logout-btn"
                >
                    {t("logout")}
                </button>

            </div>

            {/* ACCOUNT INFORMATION */}
            <section className="profile-section">

                <h2>
                    {t("accountInformation")}
                </h2>

                <div className="account-card">

                    {/* NAME */}
                    <div className="account-row">

                        <span className="account-label">
                            {t("name")}
                        </span>

                        <span className="account-value">
                            {user?.name || t("notAvailable")}
                        </span>

                    </div>

                    {/* EMAIL */}
                    <div className="account-row">

                        <span className="account-label">
                            {t("email")}
                        </span>

                        <span className="account-value">
                            {user?.email || t("notAvailable")}
                        </span>

                    </div>

                    {/* PHONE */}
                    <div className="account-row">

                        <span className="account-label">
                            {t("phone")}
                        </span>

                        <span className="account-value">
                            {user?.phone || t("notAdded")}
                        </span>

                    </div>

                    {/* ADDRESS */}
                    <div className="account-row">

                        <span className="account-label">
                            {t("address")}
                        </span>

                        <span className="account-value">
                            {user?.address || t("notAdded")}
                        </span>

                    </div>

                    {/* ACCOUNT STATUS */}
                    <div className="account-row">

                        <span className="account-label">
                            {t("accountStatus")}
                        </span>

                        <span className="status-active">
                            {t("active")}
                        </span>

                    </div>

                </div>
            </section>

            {/* CURRENT SUBSCRIPTION */}
            <section className="profile-section">

                <div className="section-heading">

                    <h2>
                        {t("currentSubscription")}
                    </h2>

                    <button
                        onClick={() => navigate("/my")}
                        className="view-btn"
                    >
                        {t("viewDetails")}
                    </button>

                </div>

                {subscription ? (

                    <div className="subscription-card">

                        {/* PLAN */}
                        <div className="subscription-plan">

                            <span className="small-title">
                                {t("currentPlan")}
                            </span>

                            <h2>
                                {subscription.plan}
                            </h2>

                            <p>
                                ₹{subscription.amount}/{t("month")}
                            </p>

                        </div>

                        {/* STATUS */}
                        <div className="subscription-status">

                            <span className="small-title">
                                {t("status")}
                            </span>

                            <span
                                className={
                                    subscription.status === "active"
                                        ? "status-active"
                                        : "status-expired"
                                }
                            >
                                {t(subscription.status)}
                            </span>

                        </div>

                        {/* EXPIRY DATE */}
                        <div className="subscription-date">

                            <span className="small-title">
                                {t("expiryDate")}
                            </span>

                            <p>
                                {subscription.expiryDate
                                    ? formatDate(subscription.expiryDate)
                                    : t("notAvailable")}
                            </p>

                        </div>

                    </div>

                ) : (

                    <div className="no-subscription">

                        <h3>
                            {t("noActiveSubscription")}
                        </h3>

                        <p>
                            {t("upgradeAccountMessage")}
                        </p>

                        <button
                            onClick={() =>
                                navigate("/s/Silver/299")
                            }
                        >
                            {t("explorePlans")}
                        </button>

                    </div>

                )}

            </section>

            {/* QUICK LINKS */}
            <section className="profile-section">

                <h2>
                    {t("quickAccess")}
                </h2>

                <div className="quick-grid">

                    {/* PAYMENT HISTORY */}
                    <div
                        className="quick-card"
                        onClick={() => navigate("/my")}
                    >

                        <div className="quick-icon">
                            💳
                        </div>

                        <h3>
                            {t("paymentHistory")}
                        </h3>

                        <p>
                            {t("viewPreviousPayments")}
                        </p>

                    </div>

                    {/* SETTINGS */}
                    <div
                        className="quick-card"
                        onClick={() => navigate("/settings")}
                    >

                        <div className="quick-icon">
                            ⚙️
                        </div>

                        <h3>
                            {t("settings")}
                        </h3>

                        <p>
                            {t("manageAccountSettings")}
                        </p>

                    </div>

                    {/* UPGRADE PLAN */}
                    <div
                        className="quick-card"
                        onClick={() =>
                            navigate("/s/Silver/299")
                        }
                    >

                        <div className="quick-icon">
                            ⭐
                        </div>

                        <h3>
                            {t("upgradePlan")}
                        </h3>

                        <p>
                            {t("explorePremiumPlans")}
                        </p>

                    </div>

                </div>
            </section>

        </div>
    );
};

export default Profile;
