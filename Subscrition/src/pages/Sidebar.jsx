
import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Sidebar = () => {

  const { t } = useTranslation();

  return (
    <div className="Box">

      {/* Main Menu */}

      <ul className="menu-1">

        {/* Home */}
        <li>
          <Link to="/">{t("home")}</Link>
        </li>

        {/* My Subscription */}
        <li>
          <Link to="/my">{t("mySubscription")}</Link>
        </li>

        {/* Upgrade to Premium */}
        <li>
          <Link to="/">{t("upgrade")}</Link>
        </li>

      </ul>

      {/* Account & Support */}

      <ul className="menu-2">

        {/* Profile */}
        <li>
          <Link to="/Profile">{t("profile")}</Link>
        </li>

        {/* Settings */}
        <li>
          <Link to="/Setting">{t("settings")}</Link>
        </li>

        {/* Questions */}
        <li>
          <Link to="/questions">{t("questions")}</Link>
        </li>

        {/* Community Feed */}
        <li>
          <Link to="/community-feed">{t("communityFeed")}</Link>
        </li>

      </ul>

    </div>
  );
};

export default Sidebar;
