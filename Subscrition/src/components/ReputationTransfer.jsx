import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./ReputationTransfer.css";

const API = "https://subflow-backend-jjsk.onrender.com";

const ReputationTransfer = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [receiverId, setReceiverId] = useState("");
    const [points, setPoints] = useState("");
    const [reason, setReason] = useState("");
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const fetchBalance = async () => {
        try {
            const response = await fetch(`${API}/api/users/getProfile`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("failedToFetchProfile"));
            }

            const user = data.user || data.profile || data.data?.user || data;
            setBalance(Number(user.reputation || 0));
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchBalance();
    }, []);

    const handleTransfer = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        const amount = Number(points);

        if (!receiverId.trim()) {
            setError(t("pleaseEnterReceiver"));
            return;
        }

        if (!Number.isInteger(amount) || amount <= 0 || amount > 50) {
            setError(t("transferRangeError"));
            return;
        }

        if (balance <= 50 || amount >= balance) {
            setError(t("balanceRuleError"));
            return;
        }

        if (!reason.trim()) {
            setError(t("pleaseEnterReason"));
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${API}/api/answers/transfer`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    receiverId: receiverId.trim(),
                    points: amount,
                    reason: reason.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("transferFailed"));
            }

            setMessage(data.message || t("transferSuccess"));
            setReceiverId("");
            setPoints("");
            setReason("");

            await fetchBalance();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="transfer-page">
            <div className="transfer-header">
                <h1>{t("transferReputation")}</h1>
                <p>{t("shareReputationDescription")}</p>
            </div>

            <div className="transfer-card">
                <div className="transfer-balance">
                    <p>{t("yourCurrentReputation")}</p>
                    <h2>{balance} {t("pointsLabel")}</h2>
                </div>

                {error && <div className="transfer-error">{error}</div>}
                {message && <div className="transfer-success">{message}</div>}

                <form className="transfer-form" onSubmit={handleTransfer}>
                    <label>{t("receiverUserId")}</label>
                    <input
                        type="text"
                        value={receiverId}
                        onChange={(e) => setReceiverId(e.target.value)}
                        placeholder={t("enterReceiverUserId")}
                        required
                    />

                    <label>{t("pointsToTransfer")}</label>
                    <input
                        type="number"
                        min="1"
                        max="50"
                        value={points}
                        onChange={(e) => setPoints(e.target.value)}
                        placeholder={t("maximum50Points")}
                        required
                    />

                    <label>{t("transferReason")}</label>
                    <input
                        type="text"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder={t("enterTransferReason")}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? t("transferring") : t("transferPoints")}
                    </button>
                </form>

                <div className="transfer-info">
                    <h3>{t("transferRules")}</h3>
                    <p>• {t("minBalanceRule")}</p>
                    <p>• {t("maxPerTransactionRule")}</p>
                    <p>• {t("maxDailyRule")}</p>
                    <p>• {t("irreversibleRule")}</p>
                </div>

                <button
                    className="transfer-back-btn"
                    onClick={() => navigate("/my-reputation")}
                >
                    {t("backToCommunity")}
                </button>
            </div>
        </div>
    );
};

export default ReputationTransfer;
