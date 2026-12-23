import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./MyReputation.css";

const API = "https://subflow-backend-jjsk.onrender.com";

const Reputation = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [user, setUser] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const fetchReputationData = async () => {
        try {
            setLoading(true);
            setError("");

            if (!token) {
                setError(t("loginToViewReputation"));
                return;
            }

            const headers = { Authorization: `Bearer ${token}` };

            const [profileResponse, historyResponse] = await Promise.all([
                fetch(`${API}/api/users/getProfile`, { method: "GET", headers }),
                fetch(`${API}/api/answers/transfer-history`, { method: "GET", headers })
            ]);

            const profileData = await profileResponse.json();
            const historyData = await historyResponse.json();

            if (!profileResponse.ok) {
                throw new Error(profileData.message || t("failedToFetchProfile"));
            }

            if (!historyResponse.ok) {
                throw new Error(profileData.message || t("failedToFetchTransferHistory"));
            }

            const profile =
                profileData.user ||
                profileData.profile ||
                profileData.data?.user ||
                profileData.data?.profile ||
                profileData.data ||
                profileData;

            setUser(profile);

            const transactions =
                historyData.history ||
                historyData.data?.history ||
                historyData.transactions ||
                historyData.data?.transactions ||
                [];

            setHistory(Array.isArray(transactions) ? transactions : []);

        } catch (err) {
            console.error("REPUTATION ERROR:", err);
            setError(err.message || t("somethingWentWrong"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReputationData();
    }, []);

    if (loading) {
        return (
            <div className="reputation-page">
                <h2>{t("loadingReputation")}</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="reputation-page">
                <h2>{t("unableToLoadReputation")}</h2>
                <p>{error}</p>
                <button onClick={fetchReputationData}>
                    {t("retry")}
                </button>
            </div>
        );
    }

    const reputation = Number(user?.reputation || 0);
    const currentUserId = String(user?._id || user?.id || "");

    const getId = (value) => {
        if (!value) return "";
        return String(value._id || value.id || value);
    };

    const privileges = [
        { name: "unrestrictedCommenting", points: 50 },
        { name: "editCommunityPosts", points: 100 },
        { name: "voteToCloseQuestions", points: 250 },
        { name: "reportInappropriateContent", points: 500 }
    ];

    const totalSent = history
        .filter((item) => getId(item.sender) === currentUserId)
        .reduce((total, item) => total + Number(item.points || 0), 0);

    const totalReceived = history
        .filter((item) => getId(item.receiver) === currentUserId)
        .reduce((total, item) => total + Number(item.points || 0), 0);

    const formatDate = (date) => {
        if (!date) return t("dateUnavailable");

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return t("dateUnavailable");
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="reputation-page">

            <div className="reputation-header">
                <div>
                    <h1>{t("myReputation")}</h1>
                    <p>{t("reputationDescription")}</p>
                </div>

                <button onClick={() => navigate("/community")}>
                    {t("backToCommunity")}
                </button>
            </div>

            <div className="reputation-score-card">
                <div>
                    <p>{t("totalReputation")}</p>
                    <h1>{reputation}</h1>
                    <span>
                        {user?.name || t("communityContributor")}
                    </span>
                </div>

                <div className="trophy-icon">🏆</div>
            </div>

            <div className="reputation-stats">

                <div className="reputation-stat">
                    <span>📤</span>
                    <h2>{totalSent}</h2>
                    <p>{t("pointsTransferred")}</p>
                </div>

                <div className="reputation-stat">
                    <span>📥</span>
                    <h2>{totalReceived}</h2>
                    <p>{t("pointsReceived")}</p>
                </div>

                <div className="reputation-stat">
                    <span>💳</span>
                    <h2>{history.length}</h2>
                    <p>{t("totalTransactions")}</p>
                </div>

                <div className="reputation-stat">
                    <span>🎯</span>
                    <h2>
                        {privileges.filter(
                            (item) => reputation >= item.points
                        ).length}
                    </h2>
                    <p>{t("unlockedPrivileges")}</p>
                </div>

            </div>

            <section className="reputation-section">
                <h2>{t("communityPrivileges")}</h2>

                {privileges.map((item) => {
                    const unlocked = reputation >= item.points;

                    return (
                        <div className="privilege-item" key={item.points}>
                            <div>
                                <h4>
                                    {unlocked ? "🔓" : "🔒"} {t(item.name)}
                                </h4>

                                <p>
                                    {t("reputationPointsRequired", {
                                        points: item.points
                                    })}
                                </p>
                            </div>

                            <span className={unlocked ? "unlocked" : "locked"}>
                                {unlocked ? t("unlocked") : t("locked")}
                            </span>
                        </div>
                    );
                })}
            </section>

            <section className="reputation-actions">

                <div>
                    <h2>{t("transferReputation")}</h2>
                    <p>{t("shareReputationDescription")}</p>

                    <button onClick={() => navigate("/reputation/transfer")}>
                        {t("transferPoints")}
                    </button>
                </div>

                <div>
                    <h2>{t("transactionHistory")}</h2>
                    <p>{t("viewPreviousTransfers")}</p>

                    <button onClick={() => navigate("/reputation-history")}>
                        {t("viewHistory")}
                    </button>
                </div>

            </section>

            <section className="reputation-section">
                <h2>{t("recentTransferActivity")}</h2>

                {history.length === 0 ? (
                    <p>{t("noTransfersYet")}</p>
                ) : (
                    history.map((item) => {
                        const isSent = getId(item.sender) === currentUserId;
                        const otherUser = isSent ? item.receiver : item.sender;

                        return (
                            <div className="activity-item" key={item._id}>
                                <div>
                                    <h4>
                                        {isSent
                                            ? t("sentTo", {
                                                name: otherUser?.name || t("unknownUser")
                                            })
                                            : t("receivedFrom", {
                                                name: otherUser?.name || t("unknownUser")
                                            })}
                                    </h4>

                                    <p>{formatDate(item.createdAt)}</p>
                                </div>

                                <strong className={isSent ? "negative" : "positive"}>
                                    {isSent ? "-" : "+"}{item.points}
                                </strong>
                            </div>
                        );
                    })
                )}
            </section>

            <button
                onClick={fetchReputationData}
                className="refresh-reputation"
            >
                {t("refreshReputation")}
            </button>

        </div>
    );
};

export default Reputation;
