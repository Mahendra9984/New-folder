
import React from 'react';
import "./RightSidebar.css";
import { useTranslation } from 'react-i18next';

const RightSidebar = () => {
    const { t } = useTranslation();

    return (
        <>
            <div className="gap">

                {/* Subscription Summary */}

                <div className="cont-2">

                    <h3>{t("subscriptionSummary")}</h3>

                    <main id="box">

                        <div className="u">
                            <p>{t("plan")}</p>
                            <p>{t("bronzePlan")}</p>
                        </div>

                        <div className="d1">
                            <p>{t("billingCycle")}</p>
                            <p>{t("monthly")}</p>
                        </div>

                        <div className="d2">
                            <p>{t("amountPaid")}</p>
                            <p>₹116.82</p>
                        </div>

                        <div className="d3">
                            <p>{t("paymentMethod")}</p>
                            <p className="upi">{t("upi")}</p>
                        </div>

                        <div className="d4">
                            <p>{t("paymentDate")}</p>
                            <p>15 Jul 2025, 11:45 AM</p>
                        </div>

                    </main>

                    {/* Status Box */}

                    <div className="cont-3">

                        <h3>{t("statusActive")}</h3>

                        <p>
                            {t("yourSubscriptionIsActiveAndAll")}
                        </p>

                    </div>

                </div>

                {/* What's Next */}

                <div className="cont-4">

                    <h3>{t("whatsNext")}</h3>

                    <p>{t("yourBronzeBadgeIsNowActive")}</p>

                    <p>{t("itWillBeVisibleOnYourProfile")}</p>

                    <h3>
                        <b>{t("tryAdvancedSearchFilters")}</b>
                    </h3>

                    <p>{t("findContentFasterAndBetter")}</p>

                    <h3>
                        <b>{t("haveQuestions")}</b>
                    </h3>

                    <p>{t("weAreHereToHelpYouAnytime")}</p>

                </div>

            </div>
        </>
    );
};

export default RightSidebar;
