import React from "react";
import { useTranslation } from "react-i18next";
import "./login.css";

const Button = ({ onClick }) => {
    const { t } = useTranslation();

    return (
        <div className="Log">
            <button onClick={onClick}>
                {t("login")}
            </button>
        </div>
    );
};

const button = ({ onClick }) => {
    const { t } = useTranslation();

    return (
        <div className="send">
            <button onClick={onClick}>
                {t("sendOTP")}
            </button>
        </div>
    );
};

export default Button;
