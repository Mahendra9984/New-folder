import React, { useEffect, useState, useRef } from "react";
import "./Navbar.css";
import Button from "./Button";
import Login from "./Login";
import Register from "./Register";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Navbar = ({ search = "", setSearch }) => {

    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    const [user, setUser] = useState(null);
    const [Language, setLanguage] = useState("en");

    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const profileMenuRef = useRef(null);

    const { t, i18n } = useTranslation();
    const navigate = useNavigate();


    // =========================================
    // LOAD USER DYNAMICALLY
    // =========================================

    const loadUser = () => {

        try {

            const token = localStorage.getItem("token");
            const storedUser = localStorage.getItem("user");

            if (!token || !storedUser || storedUser === "undefined" || storedUser === "null") {

                setUser(null);
                setShowProfileMenu(false);

                return;
            }

            const parsedUser = JSON.parse(storedUser);

            if (parsedUser && typeof parsedUser === "object") {
                setUser(parsedUser);
            } else {
                setUser(null);
            }

        } catch (error) {

            console.log("USER JSON ERROR:", error);

            localStorage.removeItem("user");
            setUser(null);

        }

    };


    // =========================================
    // LISTEN LOGIN / STORAGE EVENTS
    // =========================================

    useEffect(() => {

        loadUser();

        const handleUserLogin = () => {
            loadUser();
        };

        window.addEventListener("userLogin", handleUserLogin);
        window.addEventListener("storage", handleUserLogin);

        return () => {

            window.removeEventListener("userLogin", handleUserLogin);
            window.removeEventListener("storage", handleUserLogin);

        };

    }, []);


    // =========================================
    // CLOSE DROPDOWN ON OUTSIDE CLICK
    // =========================================

    useEffect(() => {

        const handleOutsideClick = (event) => {

            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target)
            ) {
                setShowProfileMenu(false);
            }

        };

        const handleEscape = (event) => {

            if (event.key === "Escape") {
                setShowProfileMenu(false);
            }

        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {

            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);

        };

    }, []);


    // =========================================
    // NAVIGATION FUNCTIONS
    // =========================================

    const handleUpgrade = (amount, plan) => {
        navigate(`/s/${plan}/${amount}`);
    };

    const handleHome = () => {
        navigate("/");
    };

    const handleQuestions = () => {
        navigate("/questions");
    };

    const handleTags = () => {
        navigate("/tags");
    };

    const handlePremium = () => {
        navigate("/s/Silver/299");
    };


    // =========================================
    // SECURITY DASHBOARD NAVIGATION
    // =========================================

    const handleSecurityDashboard = () => {

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first to access Security Dashboard.");
            setShowLogin(true);
            return;
        }

        setShowProfileMenu(false);

        navigate("/security-dashboard");

    };


    // =========================================
    // PROFILE NAVIGATION
    // =========================================

    const handleProfileNavigation = (path) => {

        setShowProfileMenu(false);
        navigate(path);

    };


    // =========================================
    // LOGIN POPUP
    // =========================================

    const handleOpenLogin = () => {

        setShowRegister(false);
        setShowLogin(true);

    };

    const handleOpenRegister = () => {

        setShowLogin(false);
        setShowRegister(true);

    };

    const handleCloseLogin = () => {

        setShowLogin(false);
        loadUser();

    };


    // =========================================
    // REGISTER POPUP
    // =========================================

    const handleCloseRegister = () => {
        setShowRegister(false);
    };


    // =========================================
    // LANGUAGE CHANGE WITH OTP
    // =========================================


    const handleLanguage = async (e) => {
        const selectedLanguage = e.target.value;

        if (selectedLanguage === Language) return;

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first to verify language change.");
            return;
        }

        try {
            // STEP 1: Send OTP to registered email
            const response = await fetch(
                "https://subflow-backend-jjsk.onrender.com/api/users/language-otp",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        language: selectedLanguage
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to send OTP");
                return;
            }

            alert("OTP sent to your registered email");

            // STEP 2: Enter email OTP
            const otp = prompt("Enter the 6-digit OTP sent to your email:");

            if (otp === null) return;

            if (!/^\d{6}$/.test(otp.trim())) {
                alert("Please enter a valid 6-digit OTP");
                return;
            }

            // STEP 3: Verify OTP
            const verifyResponse = await fetch(
                "https://subflow-backend-jjsk.onrender.com/api/users/verify-language-otp",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        otp: otp.trim()
                    })
                }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
                alert(verifyData.message || "Invalid OTP");
                return;
            }

            // STEP 4: Apply selected language
            await i18n.changeLanguage(verifyData.language || selectedLanguage);

            setLanguage(verifyData.language || selectedLanguage);

            alert("Language changed successfully!");

        } catch (error) {
            console.error("LANGUAGE ERROR:", error);
            alert("Server error. Please try again.");
        }
    };


    // =========================================
    // DYNAMIC USER INFORMATION
    // =========================================

    const userName =
        user?.name?.trim()?.split(" ")[0] ||
        user?.username?.trim()?.split(" ")[0] ||
        "User";

    const profileLetter = userName.charAt(0).toUpperCase();

    const userEmail = user?.email || "SubFlow User";

    const profileImage =
        user?.profilePicture ||
        user?.avatar ||
        user?.photo ||
        null;


    // =========================================
    // PROFILE DROPDOWN TOGGLE
    // =========================================

    const handleProfileMenu = () => {
        setShowProfileMenu((previous) => !previous);
    };


    // =========================================
    // UI
    // =========================================

    return (

        <nav>

            {/* NAVBAR */}

            <div className="nav">

                {/* LOGO */}

                <div
                    className="log"
                    onClick={handleHome}
                    style={{ cursor: "pointer" }}
                >
                    <h2>{t("subFlow")}</h2>
                </div>


                {/* NAV LINKS */}

                <ul className="nav-links">

                    <li onClick={handleHome}>
                        {t("home")}
                    </li>

                    <li onClick={handleQuestions}>
                        {t("questions")}
                    </li>

                    <li onClick={handleTags}>
                        {t("tags")}
                    </li>

                    <li onClick={handlePremium}>
                        {t("premium")}
                    </li>

                    {/* SECURITY DASHBOARD BUTTON - LOGIN ONLY */}

                    {user && (

                        <li
                            className="security-dashboard-link"
                            onClick={handleSecurityDashboard}
                            title="Open Security Dashboard"
                        >
                            {/* 🛡️ Security Dashboard */}
                        </li>

                    )}

                </ul>


                {/* SEARCH */}

                <div className="search">

                    <input
                        className="search-input"
                        type="text"
                        placeholder={t("searchPlaceholder")}
                        value={search}
                        onChange={(e) => {

                            if (setSearch) {
                                setSearch(e.target.value);
                            }

                        }}
                    />

                </div>


                {/* LANGUAGE SELECTOR */}

                <select
                    name="Language"
                    id="Language"
                    value={Language}
                    onChange={handleLanguage}
                >

                    <option value="es">Spanish</option>
                    <option value="hi">Hindi</option>
                    <option value="en">English</option>
                    <option value="fr">French</option>
                    <option value="zh">Chinese</option>
                    <option value="pt">Portuguese</option>

                </select>


                {/* USER PROFILE */}

                {user ? (

                    <div
                        className="navbar-user"
                        ref={profileMenuRef}
                    >

                        <button
                            type="button"
                            className="profile-letter"
                            onClick={handleProfileMenu}
                            title={userName}
                            aria-label="Open profile menu"
                            aria-expanded={showProfileMenu}
                        >

                            {profileImage ? (

                                <img
                                    src={profileImage}
                                    alt="Profile"
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />

                            ) : (

                                profileLetter

                            )}

                        </button>


                        {/* PROFILE DROPDOWN */}

                        {showProfileMenu && (

                            <div className="profile-dropdown">

                                <div className="dropdown-user-info">

                                    <div className="dropdown-avatar">

                                        {profileImage ? (
                                            <img src={profileImage} alt="User" />
                                        ) : (
                                            profileLetter
                                        )}

                                    </div>

                                    <div className="dropdown-user-details">

                                        <strong>{userName}</strong>
                                        <span>{userEmail}</span>

                                    </div>

                                </div>


                                <div className="dropdown-divider"></div>


                                <button
                                    type="button"
                                    onClick={() => handleProfileNavigation("/Profile")}
                                >
                                    <span>👤</span>
                                    My Profile
                                </button>


                                <button
                                    type="button"
                                    onClick={() => handleProfileNavigation("/Setting")}
                                >
                                    <span>⚙️</span>
                                    Settings
                                </button>


                                <button
                                    type="button"
                                    className="security-menu-item"
                                    onClick={handleSecurityDashboard}
                                >
                                    <span>🛡️</span>
                                    Security Dashboard
                                </button>

                                <button
                                type="button"
                                className="my-reputation"
                                onClick={()=>navigate("/my-reputation")}
                                >
                                    <span>🏆</span>
                                    My Reputation
                                </button>

                            </div>

                        )}

                    </div>

                ) : (

                    <Button onClick={handleOpenLogin} />

                )}

            </div>


            {/* HERO */}

            <section className="hero">

                {user ? (

                    <>

                        <h1>
                            {t("welcome", { name: userName })}
                        </h1>

                        <p className="note">
                            {t("welcomeMessage")}
                        </p>

                    </>

                ) : (

                    <>

                        <h1>
                            {t("chooseYourPlan")}
                        </h1>

                        <p className="note">
                            {t("upgradeYourAccountAndUnlockPremiumFeatures")}
                        </p>

                    </>

                )}

            </section>


            {/* PRICING SECTION */}

            <section className="block">

                {/* FREE PLAN */}

                <div className="pricing-card free">

                    <h3>{t("free")}</h3>

                    <h1>₹0</h1>

                    <span className="month">
                        {t("perMonth")}
                    </span>

                    <p className="plan-title">
                        {t("gettingStarted")}
                    </p>

                    <ul className="plan-features">

                        <li>✔ {t("questionsPerDay", { count: 1 })}</li>
                        <li>✔ {t("basicSearch")}</li>
                        <li>✔ {t("communityAccess")}</li>
                        <li>✔ {t("standardSupport")}</li>
                        <li>✖ {t("limitedBookmarks")}</li>

                    </ul>

                    <button
                        className="one"
                        onClick={() => navigate("/questions")}
                    >
                        {t("currentPlan")}
                    </button>

                </div>


                {/* BRONZE PLAN */}

                <div className="pricing-card bronze">

                    <h3>{t("bronze")}</h3>

                    <h1>₹99</h1>

                    <span className="month">
                        {t("perMonth")}
                    </span>

                    <p className="plan-title">
                        {t("bestForLearners")}
                    </p>

                    <ul className="plan-features">

                        <li>✔ {t("questionsPerDay", { count: 5 })}</li>
                        <li>✔ {t("bronzeProfileBadge")}</li>
                        <li>✔ {t("advancedSearch")}</li>
                        <li>✔ {t("standardSupport")}</li>
                        <li>✔ {t("bookmarksCount", { count: 10 })}</li>

                    </ul>

                    <button
                        className="two"
                        onClick={() => handleUpgrade(99, "Bronze")}
                    >
                        {t("upgrade")}
                    </button>

                </div>


                {/* SILVER PLAN */}

                <div className="pricing-card silver">

                    <div className="badge">
                        {t("mostPopular")}
                    </div>

                    <h3>{t("silver")}</h3>

                    <h1>₹299</h1>

                    <span className="month">
                        {t("perMonth")}
                    </span>

                    <p className="plan-title">
                        {t("forRegularContributors")}
                    </p>

                    <ul className="plan-features">

                        <li>✔ {t("questionsPerDay", { count: 15 })}</li>
                        <li>✔ {t("silverProfileBadge")}</li>
                        <li>✔ {t("prioritySupport")}</li>
                        <li>✔ {t("enhancedVisibility")}</li>
                        <li>✔ {t("unlimitedBookmarks")}</li>

                    </ul>

                    <button
                        className="three"
                        onClick={() => handleUpgrade(299, "Silver")}
                    >
                        {t("upgrade")}
                    </button>

                </div>


                {/* GOLD PLAN */}

                <div className="pricing-card gold">

                    <h3>{t("gold")}</h3>

                    <h1>₹999</h1>

                    <span className="month">
                        {t("perMonth")}
                    </span>

                    <p className="plan-title">
                        {t("forPowerUsers")}
                    </p>

                    <ul className="plan-features">

                        <li>✔ {t("unlimitedQuestions")}</li>
                        <li>✔ {t("goldProfileBadge")}</li>
                        <li>✔ {t("highestSearchPriority")}</li>
                        <li>✔ {t("featuredProfile")}</li>
                        <li>✔ {t("prioritySupport")}</li>
                        <li>✔ {t("communityFeatures")}</li>

                    </ul>

                    <button
                        className="four"
                        onClick={() => handleUpgrade(999, "Gold")}
                    >
                        {t("upgrade")}
                    </button>

                </div>

            </section>


            {/* FOOTER */}

            <section className="cont2">

                <h2>
                    {t("securePlans")}
                </h2>

                <p>
                    {t("subscriptionFlexibility")}
                </p>

            </section>


            {/* LOGIN POPUP */}

            {showLogin && (

                <Login
                    onClose={handleCloseLogin}
                    onRegister={handleOpenRegister}
                />

            )}


            {/* REGISTER POPUP */}

            {showRegister && (

                <Register
                    onClose={handleCloseRegister}
                    onLogin={handleOpenLogin}
                />

            )}

        </nav>

    );

};

export default Navbar;
