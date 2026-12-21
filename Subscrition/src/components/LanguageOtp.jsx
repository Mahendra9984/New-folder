
import React, { useState } from "react";
import "./LanguageOTP.css";

const LanguageOTP = ({ language, onVerify, onCancel }) => {
    const [otp, setOtp] = useState("");

    const languageNames = {
        en: "English",
        es: "Spanish",
        hi: "Hindi",
        pt: "Portuguese",
        zh: "Chinese",
        fr: "French"
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (otp.length !== 6) {
            alert("Please enter a valid 6-digit OTP");
            return;
        }

        onVerify(otp);
    };

    return (
        <div className="language-otp-overlay">
            <div className="language-otp-modal">

                <button
                    className="language-otp-close"
                    onClick={onCancel}
                    type="button"
                >
                    ×
                </button>

                <div className="language-otp-icon">🔐</div>

                <h2>Verify Language Change</h2>

                <p>
                    You are switching your language to
                    <strong> {languageNames[language]}</strong>.
                </p>

                <p className="language-otp-info">
                    An OTP has been sent to your registered email address.
                    Please check your inbox.
                </p>

                <form onSubmit={handleSubmit}>
                    <label>Enter 6-digit Email OTP</label>

                    <input
                        type="text"
                        value={otp}
                        onChange={(e) =>
                            setOtp(
                                e.target.value.replace(/\D/g, "").slice(0, 6)
                            )
                        }
                        placeholder="Enter Email OTP"
                        maxLength="6"
                        inputMode="numeric"
                        required
                    />

                    <button
                        type="submit"
                        className="language-otp-verify"
                    >
                        Verify OTP
                    </button>

                    <button
                        type="button"
                        className="language-otp-cancel"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                </form>

            </div>
        </div>
    );
};

export default LanguageOTP;
