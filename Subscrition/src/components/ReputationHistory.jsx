
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./ReputationHistory.css";

const API = "https://subflow-backend-jjsk.onrender.com";

const ReputationHistory = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [history, setHistory] = useState([]);
    const [userId, setUserId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("all");

    const token = localStorage.getItem("token");

    // Fetch profile and transfer history
    const fetchHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse, historyResponse] =
                await Promise.all([
                    fetch(`${API}/api/users/getProfile`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }),

                    fetch(`${API}/api/answers/transfer-history`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                ]);

            const profileData = await profileResponse.json();
            const historyData = await historyResponse.json();

            if (!profileResponse.ok) {
                throw new Error(
                    profileData.message || t("failedToFetchProfile")
                );
            }

            if (!historyResponse.ok) {
                throw new Error(
                    historyData.message || t("failedToFetchTransferHistory")
                );
            }

            const user =
                profileData.user ||
                profileData.profile ||
                profileData.data?.user ||
                profileData.data?.profile ||
                profileData.data;

            const loggedInUserId = user?._id || user?.id;

            if (!loggedInUserId) {
                throw new Error(t("userIdNotFound"));
            }

            setUserId(String(loggedInUserId));

            const transactions =
                historyData.history ||
                historyData.data?.history ||
                historyData.data ||
                [];

            setHistory(
                Array.isArray(transactions) ? transactions : []
            );

        } catch (err) {
            setError(err.message || t("somethingWentWrong"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchHistory();
    }, []);

    // Get MongoDB user ID
    const getId = (user) => {
        if (!user) return "";

        if (typeof user === "object") {
            return String(user._id || user.id || "");
        }

        return String(user);
    };

    // Get user name
    const getUserName = (user) => {
        if (!user) return t("unknownUser");

        if (typeof user === "object") {
            return (
                user.name ||
                user.username ||
                user.email ||
                t("unknownUser")
            );
        }

        return `${t("userIdLabel")}: ${user}`;
    };

    // Identify transaction type
    const getTransactionType = (item) => {
        return getId(item.sender) === userId
            ? "sent"
            : "received";
    };

    // Apply filters
    const filteredHistory = history.filter((item) => {
        if (filter === "all") return true;

        return getTransactionType(item) === filter;
    });

    // Calculate totals
    const totalSent = history
        .filter((item) => getTransactionType(item) === "sent")
        .reduce(
            (total, item) => total + Number(item.points || 0),
            0
        );

    const totalReceived = history
        .filter((item) => getTransactionType(item) === "received")
        .reduce(
            (total, item) => total + Number(item.points || 0),
            0
        );

    return (
        <div className="reputation-history-page">

            <div className="history-header">
                <h1>{t("reputationTransferHistory")}</h1>
                <p>{t("trackReputationTransactions")}</p>
            </div>

            {/* Transaction Summary */}
            <div className="history-summary">

                <div className="history-summary-card">
                    <h3>{t("totalSent")}</h3>
                    <h2>{totalSent}</h2>
                    <span>{t("reputationPoints")}</span>
                </div>

                <div className="history-summary-card">
                    <h3>{t("totalReceived")}</h3>
                    <h2>{totalReceived}</h2>
                    <span>{t("reputationPoints")}</span>
                </div>

                <div className="history-summary-card">
                    <h3>{t("totalTransactions")}</h3>
                    <h2>{history.length}</h2>
                    <span>{t("transactions")}</span>
                </div>

            </div>

            {/* History Records */}
            <div className="history-main-card">

                <div className="history-toolbar">
                    <h2>{t("transactionRecords")}</h2>

                    <button
                        className="history-refresh-btn"
                        onClick={fetchHistory}
                        disabled={loading}
                    >
                        {loading ? t("loading") : t("refresh")}
                    </button>
                </div>

                {/* Filters */}
                <div className="history-filters">

                    <button
                        className={filter === "all" ? "active" : ""}
                        onClick={() => setFilter("all")}
                    >
                        {t("all")}
                    </button>

                    <button
                        className={filter === "sent" ? "active" : ""}
                        onClick={() => setFilter("sent")}
                    >
                        {t("sent")}
                    </button>

                    <button
                        className={filter === "received" ? "active" : ""}
                        onClick={() => setFilter("received")}
                    >
                        {t("received")}
                    </button>

                </div>

                {/* Loading */}
                {loading && (
                    <div className="history-message">
                        {t("loadingTransactionHistory")}
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="history-error">
                        {error}
                    </div>
                )}

                {/* Empty History */}
                {!loading && !error && filteredHistory.length === 0 && (
                    <div className="history-empty">
                        <h3>{t("noTransactionsFound")}</h3>
                        <p>
                            {t("reputationTransfersAppearHere")}
                        </p>
                    </div>
                )}

                {/* Dynamic Transaction Table */}
                {!loading && !error && filteredHistory.length > 0 && (

                    <div className="history-table-wrapper">

                        <table className="history-table">

                            <thead>
                                <tr>
                                    <th>{t("transactionType")}</th>
                                    <th>{t("user")}</th>
                                    <th>{t("points")}</th>
                                    <th>{t("reason")}</th>
                                    <th>{t("dateTime")}</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredHistory.map((item) => {

                                    const type = getTransactionType(item);

                                    const otherUser =
                                        type === "sent"
                                            ? item.receiver
                                            : item.sender;

                                    return (
                                        <tr key={item._id}>

                                            <td>
                                                <span
                                                    className={
                                                        type === "sent"
                                                            ? "history-sent"
                                                            : "history-received"
                                                    }
                                                >
                                                    {type === "sent"
                                                        ? t("sent")
                                                        : t("received")}
                                                </span>
                                            </td>

                                            <td>
                                                {getUserName(otherUser)}
                                            </td>

                                            <td>
                                                <strong
                                                    className={
                                                        type === "sent"
                                                            ? "points-minus"
                                                            : "points-plus"
                                                    }
                                                >
                                                    {type === "sent" ? "-" : "+"}
                                                    {item.points}
                                                </strong>
                                            </td>

                                            <td>
                                                {item.reason || t("notAvailable")}
                                            </td>

                                            <td>
                                                {item.createdAt
                                                    ? new Date(
                                                        item.createdAt
                                                    ).toLocaleString("en-IN")
                                                    : t("notAvailable")}
                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>

                        </table>

                    </div>
                )}

                <button
                    className="history-back-btn"
                    onClick={() => navigate("/my-reputation")}
                >
                    {t("backToReputation")}
                </button>

            </div>

        </div>
    );
};

export default ReputationHistory;
