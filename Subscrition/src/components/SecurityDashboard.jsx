import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import "./SecurityDashboard.css";

const API = "https://subflow-backend-jjsk.onrender.com/api/users";

const SecurityDashboard = () => {
    const { t } = useTranslation();

    const [sessions, setSessions] = useState([]);
    const [loginActivity, setLoginActivity] = useState([]);
    const [suspiciousLogins, setSuspiciousLogins] = useState([]);
    const [trustedDevices, setTrustedDevices] = useState([]);

    const [loadingSessions, setLoadingSessions] = useState(true);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [loadingSuspicious, setLoadingSuspicious] = useState(true);
    const [loadingTrusted, setLoadingTrusted] = useState(true);

    const [error, setError] = useState("");
    const [loggingOut, setLoggingOut] = useState("");

    const token = localStorage.getItem("token");

    const [profileUser] = useState(() => {
        try {
            const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
            return savedUser?.user || savedUser?.data?.user || savedUser || {};
        } catch (err) {
            console.error("Unable to read saved profile:", err);
            return {};
        }
    });

    const displayName =
        profileUser.name ||
        profileUser.fullName ||
        profileUser.username ||
        profileUser.email ||
        "User";

    const profileLetter = displayName.trim().charAt(0).toUpperCase() || "U";

    const getHeaders = useCallback(() => ({
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    }), [token]);

    // Fetch active sessions
    const fetchActiveSessions = useCallback(async () => {
        setLoadingSessions(true);

        try {
            const response = await fetch(`${API}/active-session`, {
                method: "GET",
                headers: getHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("failedToLoadSessions"));
            }

            setSessions(Array.isArray(data.sessions) ? data.sessions : []);
        } catch (err) {
            console.error("Active sessions error:", err);
            setError(err.message);
        } finally {
            setLoadingSessions(false);
        }
    }, [getHeaders, t]);

    // Fetch login history
    const fetchLoginHistory = useCallback(async () => {
        setLoadingHistory(true);

        try {
            const response = await fetch(`${API}/login-history`, {
                method: "GET",
                headers: getHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("failedToLoadHistory"));
            }

            setLoginActivity(Array.isArray(data.history) ? data.history : []);
        } catch (err) {
            console.error("Login history error:", err);
            setError(err.message);
        } finally {
            setLoadingHistory(false);
        }
    }, [getHeaders, t]);

    // Fetch suspicious login records
    const fetchSuspiciousLogins = useCallback(async () => {
        setLoadingSuspicious(true);

        try {
            const response = await fetch(`${API}/suspicious-login`, {
                method: "GET",
                headers: getHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("failedToLoadSuspicious"));
            }

            setSuspiciousLogins(
                Array.isArray(data.suspiciousLogins)
                    ? data.suspiciousLogins
                    : []
            );
        } catch (err) {
            console.error("Suspicious login error:", err);
            setError(err.message);
        } finally {
            setLoadingSuspicious(false);
        }
    }, [getHeaders, t]);

    // Fetch trusted devices
    const fetchTrustedDevices = useCallback(async () => {
        setLoadingTrusted(true);

        try {
            const response = await fetch(`${API}/trusted-devices`, {
                method: "GET",
                headers: getHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("failedToLoadTrusted"));
            }

            setTrustedDevices(
                Array.isArray(data.devices) ? data.devices : []
            );
        } catch (err) {
            console.error("Trusted devices error:", err);
            setError(err.message);
        } finally {
            setLoadingTrusted(false);
        }
    }, [getHeaders, t]);

    // Load all dashboard data
    const loadDashboardData = useCallback(() => {
        if (!token) {
            setError(t("authenticationTokenMissing"));
            setLoadingSessions(false);
            setLoadingHistory(false);
            setLoadingSuspicious(false);
            setLoadingTrusted(false);
            return;
        }

        setError("");

        fetchActiveSessions();
        fetchLoginHistory();
        fetchSuspiciousLogins();
        fetchTrustedDevices();
    }, [
        token,
        t,
        fetchActiveSessions,
        fetchLoginHistory,
        fetchSuspiciousLogins,
        fetchTrustedDevices,
    ]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    // Logout a particular session
    const logoutSession = async (id) => {
        if (!id) {
            alert(t("sessionIdNotFound"));
            return;
        }

        const confirmLogout = window.confirm(
            t("confirmLogoutSession")
        );

        if (!confirmLogout) return;

        setLoggingOut(id);

        try {
            const response = await fetch(`${API}/logout-session/${id}`, {
                method: "PUT",
                headers: getHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || t("unableToLogoutSession"));
            }

            setSessions((previousSessions) =>
                previousSessions.filter(
                    (session) => session._id !== id && session.sessionId !== id
                )
            );

            alert(data.message || t("sessionLogoutSuccess"));

            fetchActiveSessions();
        } catch (err) {
            console.error("Logout session error:", err);
            alert(err.message || t("somethingWentWrong"));
        } finally {
            setLoggingOut("");
        }
    };

    // Date formatter
    const formatDate = (dateValue) => {
        if (!dateValue) return t("notAvailable");

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return t("notAvailable");
        }

        return date.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    // Get latest successful login
    const successfulLogins = loginActivity.filter(
        (login) => login.status === "success"
    );

    const lastLogin = successfulLogins.length
        ? [...successfulLogins].sort(
            (a, b) =>
                new Date(b.loginTime || 0) - new Date(a.loginTime || 0)
        )[0]
        : null;

    // Sort login activity by latest date
    const sortedLoginActivity = [...loginActivity].sort(
        (a, b) =>
            new Date(b.loginTime || 0) - new Date(a.loginTime || 0)
    );

    return (
        <div className="security-layout">
            <main className="security-main">

                {/* TOP BAR */}
                <header className="security-topbar">
                    <div className="topbar-heading">
                        <span className="topbar-icon">⬡</span>
                        <span>{t("securityCenter")}</span>
                    </div>

                    <div className="topbar-user">
                        <div className="notification-button">
                            ♧
                            <sup>{suspiciousLogins.length}</sup>
                        </div>

                        <div className="user-avatar" aria-label={displayName}>
                            {profileLetter}
                        </div>
                        <strong>{displayName}</strong>
                    </div>
                </header>

                {/* PAGE CONTENT */}
                <div className="security-content">

                    <div className="security-page-heading">
                        <div>
                            <p className="security-eyebrow">
                                {t("accountProtection")}
                            </p>

                            <h1>{t("securityDashboard")}</h1>

                            <p className="security-subtitle">
                                {t("monitorSecurity")}
                            </p>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={loadDashboardData}
                        >
                            ↻ {t("refresh")}
                        </button>
                    </div>

                    {error && (
                        <div className="security-error">
                            <span>⚠</span>
                            {error}
                        </div>
                    )}

                    {/* STATISTICS */}
                    <section className="security-stats">

                        <div className="stat-card">
                            <div className="stat-icon blue">▤</div>
                            <div>
                                <p>{t("totalLoginRecords")}</p>
                                <h2>
                                    {loadingHistory ? "..." : loginActivity.length}
                                </h2>
                                <span>{t("recordedLoginActivity")}</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon green">✓</div>
                            <div>
                                <p>{t("activeSessions")}</p>
                                <h2>
                                    {loadingSessions ? "..." : sessions.length}
                                </h2>
                                <span>{t("currentlyActiveSessions")}</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon red">⚠</div>
                            <div>
                                <p>{t("suspiciousLogins")}</p>
                                <h2>
                                    {loadingSuspicious ? "..." : suspiciousLogins.length}
                                </h2>
                                <span>{t("suspiciousLoginRecords")}</span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon purple">▣</div>
                            <div>
                                <p>{t("trustedDevices")}</p>
                                <h2>
                                    {loadingTrusted ? "..." : trustedDevices.length}
                                </h2>
                                <span>{t("registeredTrustedDevices")}</span>
                            </div>
                        </div>

                    </section>

                    {/* LAST LOGIN */}
                    <section className="last-login-card">
                        <div className="last-login-icon">◷</div>

                        <div className="last-login-info">
                            <h3>{t("lastSuccessfulLogin")}</h3>

                            {loadingHistory ? (
                                <p>{t("loadingLoginInformation")}</p>
                            ) : lastLogin ? (
                                <>
                                    <p>{formatDate(lastLogin.loginTime)}</p>
                                    <span>
                                        {lastLogin.browser || t("browserUnavailable")}
                                        {" · "}
                                        {lastLogin.operatingSystem || t("osUnavailable")}
                                        {" · "}
                                        {lastLogin.location || t("locationUnavailable")}
                                    </span>
                                </>
                            ) : (
                                <p>{t("noSuccessfulLogin")}</p>
                            )}
                        </div>

                        <span className="secure-label">
                            <span></span> {t("accountActivity")}
                        </span>
                    </section>

                    {/* LOGIN ACTIVITY */}
                    <section className="security-panel">
                        <div className="panel-heading">
                            <div>
                                <h2>{t("loginActivity")}</h2>
                                <p>{t("recentLoginAttempts")}</p>
                            </div>

                            <span className="panel-count">
                                {loginActivity.length} {t("records")}
                            </span>
                        </div>

                        {loadingHistory ? (
                            <div className="empty-state">
                                {t("loadingLoginActivity")}
                            </div>
                        ) : sortedLoginActivity.length === 0 ? (
                            <div className="empty-state">
                                {t("noLoginActivity")}
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="security-table">
                                    <thead>
                                        <tr>
                                            <th>{t("device")}</th>
                                            <th>{t("browser")}</th>
                                            <th>{t("location")}</th>
                                            <th>{t("ipAddress")}</th>
                                            <th>{t("dateTime")}</th>
                                            <th>{t("status")}</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {sortedLoginActivity.map((login, index) => (
                                            <tr key={login._id || index}>
                                                <td>
                                                    {login.device ||
                                                        login.operatingSystem ||
                                                        t("unknownDevice")}
                                                </td>

                                                <td>
                                                    {login.browser || t("notAvailable")}
                                                </td>

                                                <td>
                                                    {login.location || t("notAvailable")}
                                                </td>

                                                <td>
                                                    {login.ipAddress || t("notAvailable")}
                                                </td>

                                                <td>{formatDate(login.loginTime)}</td>

                                                <td>
                                                    <span
                                                        className={`status-badge ${login.status === "success"
                                                                ? "status-success"
                                                                : "status-failed"
                                                            }`}
                                                    >
                                                        {login.status === "success"
                                                            ? t("success")
                                                            : login.status === "failed"
                                                                ? t("failed")
                                                                : t("unknown")}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    {/* SUSPICIOUS LOGIN ALERTS */}
                    <section className="security-panel">
                        <div className="panel-heading">
                            <div>
                                <h2>{t("suspiciousLoginAlerts")}</h2>
                                <p>{t("unusualLoginActivity")}</p>
                            </div>

                            <span className="panel-count alert-count">
                                {suspiciousLogins.length} {t("alerts")}
                            </span>
                        </div>

                        {loadingSuspicious ? (
                            <div className="empty-state">
                                {t("checkingSuspiciousLogins")}
                            </div>
                        ) : suspiciousLogins.length === 0 ? (
                            <div className="empty-state success-empty">
                                <span>✓</span>
                                {t("noSuspiciousLogins")}
                            </div>
                        ) : (
                            <div className="alert-list">
                                {suspiciousLogins.map((item, index) => (
                                    <div
                                        className="alert-item"
                                        key={item._id || index}
                                    >
                                        <div className="alert-symbol">⚠</div>

                                        <div className="alert-details">
                                            <h3>
                                                {item.alertMessage ||
                                                    t("suspiciousActivityDetected")}
                                            </h3>

                                            <p>
                                                {item.location || t("locationUnavailable")}
                                                {" · "}
                                                {item.ipAddress || t("ipUnavailable")}
                                            </p>

                                            <span>
                                                {formatDate(item.loginTime)}
                                            </span>
                                        </div>

                                        <span className="status-badge status-failed">
                                            {t("suspicious")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* ACTIVE SESSIONS */}
                    <section className="security-panel">
                        <div className="panel-heading">
                            <div>
                                <h2>{t("activeSessions")}</h2>
                                <p>{t("devicesLoggedIn")}</p>
                            </div>

                            <span className="panel-count">
                                {sessions.length} {t("activeStatus")}
                            </span>
                        </div>

                        {loadingSessions ? (
                            <div className="empty-state">
                                {t("loadingActiveSessions")}
                            </div>
                        ) : sessions.length === 0 ? (
                            <div className="empty-state">
                                {t("noActiveSessions")}
                            </div>
                        ) : (
                            <div className="session-list">
                                {sessions.map((session, index) => {
                                    const sessionId =
                                        session._id || session.sessionId;

                                    return (
                                        <div
                                            className="session-item"
                                            key={sessionId || index}
                                        >
                                            <div className="session-device-icon">
                                                ▣
                                            </div>

                                            <div className="session-details">
                                                <h3>
                                                    {session.deviceName ||
                                                        session.device ||
                                                        session.operatingSystem ||
                                                        t("unknownDevice")}
                                                </h3>

                                                <p>
                                                    {session.browser || t("browserUnavailable")}
                                                    {" · "}
                                                    {session.location || t("locationUnavailable")}
                                                </p>

                                                <span>
                                                    IP: {session.ipAddress || t("notAvailable")}
                                                    {" · "}
                                                    {t("login")}: {formatDate(session.loginTime)}
                                                </span>
                                            </div>

                                            <div className="session-actions">
                                                <span className="active-indicator">
                                                    <span></span> {t("activeStatus")}
                                                </span>

                                                <button
                                                    className="logout-button"
                                                    disabled={
                                                        !sessionId ||
                                                        loggingOut === sessionId
                                                    }
                                                    onClick={() =>
                                                        logoutSession(sessionId)
                                                    }
                                                >
                                                    {loggingOut === sessionId
                                                        ? t("loggingOut")
                                                        : t("logoutSession")}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* TRUSTED DEVICES */}
                    <section className="security-panel">
                        <div className="panel-heading">
                            <div>
                                <h2>{t("trustedDevices")}</h2>
                                <p>{t("trustedDevicesDescription")}</p>
                            </div>

                            <span className="panel-count trusted-count">
                                {trustedDevices.length} {t("devicesLabel")}
                            </span>
                        </div>

                        {loadingTrusted ? (
                            <div className="empty-state">
                                {t("loadingTrustedDevices")}
                            </div>
                        ) : trustedDevices.length === 0 ? (
                            <div className="empty-state">
                                {t("noTrustedDevices")}
                            </div>
                        ) : (
                            <div className="trusted-device-list">
                                {trustedDevices.map((device, index) => (
                                    <div
                                        className="trusted-device-item"
                                        key={device._id || index}
                                    >
                                        <div className="trusted-device-icon">
                                            ✓
                                        </div>

                                        <div className="trusted-device-details">
                                            <h3>
                                                {device.deviceName ||
                                                    device.device ||
                                                    device.operatingSystem ||
                                                    t("unknownDevice")}
                                            </h3>

                                            <p>
                                                {device.browser || t("browserUnavailable")}
                                                {" · "}
                                                {device.location || t("locationUnavailable")}
                                            </p>

                                            <span>
                                                {t("trustedSince")}: {formatDate(device.trustedAt)}
                                            </span>
                                        </div>

                                        <span className="trusted-badge">
                                            ✓ {t("trusted")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* FOOTER */}
                    <footer className="security-footer">
                        <p>© 2026 SubFlow. {t("allRightsReserved")}</p>
                        <p>{t("accountSecurityMatters")}</p>
                    </footer>

                </div>
            </main>
        </div>
    );
};

export default SecurityDashboard;
