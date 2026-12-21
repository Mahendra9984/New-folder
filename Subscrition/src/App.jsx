import React from "react";
import Navbar from "./components/Navbar";
import Register from "./components/Register";
import Login from "./components/Login";
import MYSubscription from "./pages/MYSubscription";
import SubscribePage from "./pages/SubscribePage";
import Profile from "./pages/Profile";
import Setting from "./pages/Setting";
import QuestionPage from "./pages/QuestionPage";
import { Routes, Route } from "react-router-dom";
import ForgetPassword from "./pages/ForgetPassword";
import CommunityFeed from "./pages/CommunityFeed";
import MyReputation from "./components/MyReputation";
import SecurityDashboard from "./components/SecurityDashboard";
import ReputationTransfer from "./components/ReputationTransfer";
import ReputationHistory from "./components/ReputationHistory";

const App = () => {
    return (
        <Routes>

            {/* HOME */}
            <Route
                path="/"
                element={<Navbar />}
            />

            {/* LOGIN */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* REGISTER */}
            <Route
                path="/register"
                element={<Register />}
            />

            {/* MY SUBSCRIPTION */}
            <Route
                path="/my"
                element={<MYSubscription />}
            />

            {/* SUBSCRIBE */}
            <Route
                path="/s/:plan/:amount"
                element={<SubscribePage />}
            />

            {/* REPUTATION TRANSFER */}
            <Route
                path="/reputation/transfer"
                element={<ReputationTransfer />}
            />

            {/* PROFILE */}
            <Route
                path="/Profile"
                element={<Profile />}
            />

            {/* SETTINGS */}
            <Route
                path="/Setting"
                element={<Setting />}
            />

            {/* QUESTIONS */}
            <Route
                path="/questions"
                element={<QuestionPage />}
            />

            {/* FORGOT PASSWORD */}
            <Route
                path="/forget-password"
                element={<ForgetPassword />}
            />

            {/* COMMUNITY */}
            <Route
                path="/community-feed"
                element={<CommunityFeed />}
            />

            {/* SECURITY DASHBOARD */}
            <Route
                path="/security-dashboard"
                element={<SecurityDashboard />}
            />

            {/* MY REPUTATION */}
            <Route
                path="/my-reputation"
                element={<MyReputation />}
            />

            {/* REPUTATION HISTORY */}
            <Route
                path="/reputation-history"
                element={<ReputationHistory />}
            />

        </Routes>
    );
};

export default App;
