import React, { useEffect, useState } from "react";

import "./Mysubscription.css";

import { TiMessages } from "react-icons/ti";
import { IoMdNotificationsOutline } from "react-icons/io";
import { FaCircleQuestion } from "react-icons/fa6";

import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Sidebar from "./Sidebar.jsx";

const MYSubscription = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [subscription, setSubscription] = useState(null);
    const [payments, setPayments] = useState([]);
    const [showfeature, setShowfeature] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    const [profileImageError, setProfileImageError] = useState(false);

    const token = localStorage.getItem("token");

    // =========================
    // GET SUBSCRIPTION
    // =========================

    useEffect(() => {
        const getSubscription = async () => {
            try {
                if (!token) {
                    navigate("/");
                    return;
                }

                const response = await axios.get(
                    "https://subflow-backend-jjsk.onrender.com/api/subscription/my-subscription",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log("SUBSCRIPTION RESPONSE:", response.data);

                setSubscription(response.data.subscription || null);
            } catch (error) {
                console.log(
                    "SUBSCRIPTION ERROR:",
                    error.response?.data || error.message
                );

                setSubscription(null);
            } finally {
                setLoading(false);
            }
        };

        getSubscription();
    }, [navigate, token]);

    // =========================
    // GET PAYMENT HISTORY
    // =========================

    useEffect(() => {
        const getPaymentHistory = async () => {
            try {
                if (!token) {
                    return;
                }

                const response = await axios.get(
                    "https://subflow-backend-jjsk.onrender.com/api/subscription/Paymenthistory",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log("PAYMENT HISTORY:", response.data);

                setPayments(response.data.payments || []);
            } catch (error) {
                console.log(
                    "PAYMENT HISTORY ERROR:",
                    error.response?.data || error.message
                );

                setPayments([]);
            }
        };

        getPaymentHistory();
    }, [token]);

    // =========================
    // GET USER PROFILE
    // =========================

    useEffect(() => {
        const getUserProfile = async () => {
            try {
                if (!token) {
                    navigate("/");
                    return;
                }

                const response = await axios.get(
                    "https://subflow-backend-jjsk.onrender.com/api/users/getProfile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log("PROFILE RESPONSE:", response.data);

                if (response.data.success) {
                    setUser(response.data.user);
                    setProfileImageError(false);
                }
            } catch (error) {
                console.log(
                    "PROFILE ERROR:",
                    error.response?.data || error.message
                );
            }
        };

        getUserProfile();
    }, [navigate, token]);

    // =========================
    // PROFILE LETTER
    // =========================

    const getProfileLetter = () => {
        if (user?.name && user.name.trim()) {
            return user.name.trim().charAt(0).toUpperCase();
        }

        return "U";
    };

    // =========================
    // CHECK REAL PROFILE PHOTO
    // =========================

    const hasRealProfilePhoto =
        user?.profilephoto &&
        !String(user.profilephoto).includes("pravatar.cc") &&
        !profileImageError;

    // =========================
    // DOWNLOAD INVOICE
    // =========================

    const downloadInvoice = async (paymentId) => {
        try {
            if (!paymentId) {
                alert(t("invoiceIdNotFound"));
                return;
            }

            const response = await axios.get(
                `https://subflow-backend-jjsk.onrender.com/api/subscription/DownloadInvoice/${paymentId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    responseType: "blob",
                }
            );

            const blob = new Blob([response.data], {
                type: "application/pdf",
            });

            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = `invoice-${paymentId}.pdf`;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.log(
                "INVOICE DOWNLOAD ERROR:",
                error.response?.data || error.message
            );

            alert(t("invoiceDownloadFailed"));
        }
    };

    // =========================
    // GET NEXT PLAN
    // =========================

    const getNextPlan = () => {
        if (subscription?.plan === "Bronze") {
            return {
                plan: "Silver",
                amount: 199,
            };
        }

        if (subscription?.plan === "Silver") {
            return {
                plan: "Gold",
                amount: 999,
            };
        }

        return null;
    };

    // =========================
    // UPGRADE PLAN
    // =========================

    const handleUpgrade = () => {
        const nextPlan = getNextPlan();

        if (!nextPlan) {
            alert(t("highestPlanMessage"));
            return;
        }

        navigate(`/s/${nextPlan.plan}/${nextPlan.amount}`);
    };

    // =========================
    // PLAN FEATURES
    // =========================

    const features =
        subscription?.plan === "Bronze"
            ? [
                "bronzeFeature1",
                "bronzeFeature2",
                "bronzeFeature3",
                "bronzeFeature4",
                "bronzeFeature5",
                "bronzeFeature6",
            ]
            : subscription?.plan === "Silver"
                ? [
                    "silverFeature1",
                    "silverFeature2",
                    "silverFeature3",
                    "silverFeature4",
                    "silverFeature5",
                    "silverFeature6",
                ]
                : subscription?.plan === "Gold"
                    ? [
                        "goldFeature1",
                        "goldFeature2",
                        "goldFeature3",
                        "goldFeature4",
                        "goldFeature5",
                        "goldFeature6",
                    ]
                    : [];

    // =========================
    // SHOW / HIDE FEATURES
    // =========================

    const handleFeature = () => {
        setShowfeature((prev) => !prev);
    };

    // =========================
    // DATE FORMAT
    // =========================

    const formatDate = (date) => {
        if (!date) {
            return t("notAvailable");
        }

        return new Date(date).toLocaleDateString(t("dateLocale"), {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // =========================
    // DATE TIME FORMAT
    // =========================

    const formatDateTime = (date) => {
        if (!date) {
            return t("notAvailable");
        }

        return new Date(date).toLocaleString(t("dateLocale"), {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div className="subscription-loading">
                <div className="loading-spinner"></div>
                <h2>{t("loadingYourSubscription")}</h2>
            </div>
        );
    }

    // =========================
    // NO SUBSCRIPTION
    // =========================

    if (!subscription) {
        return (
            <div className="subscription-empty">
                <h1>{t("no Active Subscription")}</h1>

                <p>
                    {t("no Active Subscription Message")}
                </p>

                <button
                    onClick={() => navigate("/")}
                    className="empty-upgrade-btn"
                >
                    {t("viewPlans")}
                </button>
            </div>
        );
    }

    return (
        <div className="left">

            {/* TOP NAVBAR */}

            <div className="main">
                <h1>{t("subFlow")}</h1>

                <div className="se">
                    <input
                        type="text"
                        placeholder={t("searchPlaceholder")}
                    />

                    <div className="icon">

                        <TiMessages size={38} color="white" />

                        <IoMdNotificationsOutline
                            size={38}
                            color="white"
                        />

                        <FaCircleQuestion size={34} color="white" />

                        {/* PROFILE PHOTO / LETTER */}

                        {hasRealProfilePhoto ? (
                            <img
                                src={user.profilephoto}
                                alt={t("profile")}
                                onError={() => {
                                    setProfileImageError(true);
                                }}
                            />
                        ) : (
                            <div className="profile-letter">
                                {getProfileLetter()}
                            </div>
                        )}

                        <h3>
                            {user?.name?.trim()?.split(" ")[0] || t("user")}
                        </h3>

                    </div>
                </div>
            </div>

            {/* SIDEBAR */}

            <div className="con-1">
                <div className="Box">

                    <Sidebar />

                    <ul className="menu-3">

                        <li onClick={()=>{ navigate("/Setting"}}>{t("settings")}</li>

                        <li
                            onClick={() => {
                                localStorage.removeItem("token");
                                navigate("/");
                            }}
                            style={{ cursor: "pointer" }}
                        >
                            {t("logout")}
                        </li>

                    </ul>
                </div>
            </div>

            {/* MAIN CONTENT */}

            <div className="text">

                <h1>{t("My Subscription")}</h1>

                <p>
                    {t("Manage Subscription Billing Payments")}
                </p>

                {/* CURRENT PLAN */}

                <div className="b0">

                    <div className="b1">

                        <div className="b2">

                            <h3>{t("currentPlan")}</h3>

                            <h1>
                                {subscription?.plan || t("free")} {t("plan")}
                            </h1>

                            <h1>
                                ₹{subscription?.amount || 0}

                                <span>
                                    /{t("month")}
                                </span>
                            </h1>

                            <p>{t("billedMonthly")}</p>

                            <div className="b">

                                <div className="b3">

                                    <h3>{t("nextRenewal")}</h3>

                                    <p>
                                        {formatDate(subscription?.expiryDate)}
                                    </p>

                                    <small>
                                        ({t("monthly")})
                                    </small>

                                </div>

                                <div className="b4">

                                    <h3>{t("amountPaid")}</h3>

                                    <p>
                                        ₹{subscription?.amount || 0}
                                    </p>

                                    <small>
                                        ({t("includingGST")})
                                    </small>

                                </div>

                                <div className="b6">

                                    <h3>{t("invoiceId")}</h3>

                                    <p
                                        title={
                                            subscription?.orderId ||
                                            t("notAvailable")
                                        }
                                    >
                                        {subscription?.orderId ||
                                            t("notAvailable")}
                                    </p>

                                </div>

                            </div>

                            <button
                                className="upgrade-btn"
                                onClick={handleUpgrade}
                            >
                                {subscription?.plan === "Gold"
                                    ? t("currentHighestPlan")
                                    : t("upgradePlan")}
                            </button>

                        </div>
                    </div>

                    {/* PLAN BENEFITS */}

                    <div className="b5">

                        <h1 className="head">
                            {t("planBenefits")}
                        </h1>

                        <ul className="feature">

                            {(showfeature
                                ? features
                                : features.slice(0, 2)
                            ).map((feature, index) => (
                                <li key={index}>
                                    ✓ {t(feature)}
                                </li>
                            ))}

                        </ul>

                        {features.length > 2 && (
                            <div className="b10">

                                <button onClick={handleFeature}>
                                    {showfeature
                                        ? t("showLess")
                                        : t("viewAllFeatures")}
                                </button>

                            </div>
                        )}

                    </div>

                    {/* SUBSCRIPTION DETAILS */}

                    <div className="b6 subscription-details">

                        <h1 id="head">
                            {t("subscriptionDetails")}
                        </h1>

                        <ul className="Show">

                            <li className="l1">

                                <span>{t("startDate")}</span>

                                <span>
                                    {formatDate(subscription?.startDate)}
                                </span>

                            </li>

                            <li className="l1">

                                <span>{t("autoRenewal")}</span>

                                <span>{t("enabled")}</span>

                            </li>

                            <li className="l1">

                                <span>{t("paymentMethod")}</span>

                                <span>{t("upi")}</span>

                            </li>

                            <li className="l1">

                                <span>{t("billingEmail")}</span>

                                <span>
                                    {user?.email || t("notAvailable")}
                                </span>

                            </li>

                            <li className="l1">

                                <span>{t("subscriptionId")}</span>

                                <span>
                                    {subscription?._id || t("notAvailable")}
                                </span>

                            </li>

                        </ul>

                    </div>

                </div>

                {/* PAYMENT HISTORY */}

                <div className="l2">

                    <div className="l3">

                        <div className="payment-header">

                            <h1>{t("paymentHistory")}</h1>

                        </div>

                        <div className="payment-table-wrapper">

                            <table className="payment-table">

                                <thead>

                                    <tr>
                                        <th>{t("date")}</th>
                                        <th>{t("description")}</th>
                                        <th>{t("amount")}</th>
                                        <th>{t("status")}</th>
                                        <th>{t("invoice")}</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {payments.length > 0 ? (
                                        payments.map((payment) => (

                                            <tr key={payment._id}>

                                                <td>
                                                    {formatDateTime(payment.startDate)}
                                                </td>

                                                <td>
                                                    {payment.plan ||
                                                        t("subscription")}
                                                </td>

                                                <td>
                                                    ₹{payment.amount || 0}
                                                </td>

                                                <td>

                                                    <span
                                                        className={`status ${String(
                                                            payment.status || ""
                                                        ).toLowerCase()}`}
                                                    >
                                                        {payment.status
                                                            ? t(
                                                                String(payment.status).toLowerCase(),
                                                                {
                                                                    defaultValue: payment.status,
                                                                }
                                                            )
                                                            : t("unknown")}
                                                    </span>

                                                </td>

                                                <td>

                                                    <button
                                                        onClick={() =>
                                                            downloadInvoice(payment._id)
                                                        }
                                                    >
                                                        {t("download")}
                                                    </button>

                                                </td>

                                            </tr>

                                        ))
                                    ) : (

                                        <tr>

                                            <td
                                                colSpan="5"
                                                className="no-payment"
                                            >
                                                {t("no Payment History")}
                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* BILLING INFORMATION */}

                    <div className="D8">

                        <div className="D9">

                            <h1 className="H">
                                {t("billingInformation")}
                            </h1>

                            <div className="d11">

                                <div className="e1">

                                    <h4>{t("name")}</h4>

                                    <span>
                                        {user?.name || t("notAvailable")}
                                    </span>

                                </div>

                                <div className="e2">

                                    <li>{t("email")}</li>

                                    <span>
                                        {user?.email || t("notAvailable")}
                                    </span>

                                </div>

                                <div className="e3">

                                    <li>{t("phone")}</li>

                                    <span>
                                        {user?.phone || t("notAvailable")}
                                    </span>

                                </div>

                                <div className="e4">

                                    <li>{t("address")}</li>

                                    <span>
                                        {user?.address || t("notAvailable")}
                                    </span>

                                </div>

                            </div>

                        </div>

                        {/* NEED HELP */}

                        <div className="D10">

                            <h1>{t("Need Help")}</h1>

                            <p>
                                {t("Subscription Support Message")}
                            </p>

                            <div className="bt0">

                                <button className="bt1">
                                    {t("contact Support")}
                                </button>

                            </div>

                            <p>
                                {t("support Reply Time")}
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default MYSubscription;
