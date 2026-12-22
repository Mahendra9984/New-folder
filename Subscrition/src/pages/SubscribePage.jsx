
import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";

import { TiMessages } from "react-icons/ti";
import { IoMdNotificationsOutline } from "react-icons/io";
import { FaCircleQuestion } from "react-icons/fa6";

import "./SubscribePage.css";

import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";

const API = "https://subflow-backend-jjsk.onrender.com";

const SubscribePage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { plan, amount } = useParams();

    const [billingCycle, setBillingCycle] = useState("monthly");
    const [isLoading, setIsLoading] = useState(false);
    const [user, setUser] = useState(null);

    // LOAD RAZORPAY SCRIPT
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const existingScript = document.querySelector(
                'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
            );

            if (existingScript) {
                existingScript.onload = () => resolve(true);
                existingScript.onerror = () => resolve(false);
                return;
            }

            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    // GET LOGGED-IN USER
    useEffect(() => {
        const getUserProfile = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setUser(null);
                    return;
                }

                const response = await axios.get(
                    `${API}/api/users/getProfile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (response.data.success && response.data.user) {
                    setUser(response.data.user);
                } else {
                    setUser(null);
                }
            } catch (error) {
                console.error(
                    "Profile fetch error:",
                    error.response?.data || error.message
                );
                setUser(null);
            }
        };

        getUserProfile();
    }, []);

    // PRICE
    const price = Number(amount) || 0;

    // PLAN FEATURES
    const features =
        plan === "Bronze"
            ? [
                "subscribeBronzeFeature1",
                "subscribeBronzeFeature2",
                "subscribeBronzeFeature3",
            ]
            : plan === "Silver"
                ? [
                    "subscribeSilverFeature1",
                    "subscribeSilverFeature2",
                    "subscribeSilverFeature3",
                ]
                : plan === "Gold"
                    ? [
                        "subscribeGoldFeature1",
                        "subscribeGoldFeature2",
                        "subscribeGoldFeature3",
                    ]
                    : [];

    // PAYMENT METHODS
    const paymentMethods = ["UPI", "NETBANKING", "CARD"];

    // YEARLY PRICE
    const yearlyAmount = Math.max(price * 12 - 200, 0);

    // SELECTED AMOUNT
    const selectedAmount =
        billingCycle === "monthly"
            ? price
            : yearlyAmount;

    // GST
    const gst = Number((selectedAmount * 0.18).toFixed(2));

    // TOTAL PAYMENT AMOUNT
    const totalAmount = Number(
        (selectedAmount + gst).toFixed(2)
    );

    // PROFILE INITIAL
    const getProfileInitial = () => {
        if (user?.name) {
            return user.name.trim().charAt(0).toUpperCase();
        }
        return "U";
    };

    // PROFILE NAME
    const getProfileName = () => {
        if (user?.name) {
            return user.name.trim().split(/\s+/)[0];
        }
        return t("user");
    };

    // PAYMENT FUNCTION
    const handlePayment = async () => {
        if (isLoading) return;

        const token = localStorage.getItem("token");

        if (!token) {
            alert(t("pleaseLoginFirst"));
            navigate("/");
            return;
        }

        if (!plan || !price) {
            alert(t("invalidSubscriptionPlan"));
            navigate("/");
            return;
        }

        try {
            setIsLoading(true);

            // STEP 1: LOAD RAZORPAY
            const razorpayLoaded = await loadRazorpayScript();

            if (!razorpayLoaded) {
                alert(t("razorpayLoadFailed"));
                setIsLoading(false);
                return;
            }

            // STEP 2: CHECK EXISTING SUBSCRIPTION
            try {
                const subscriptionCheck = await axios.get(
                    `${API}/api/subscription/my-subscription`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const existingSubscription =
                    subscriptionCheck.data?.subscription;

                if (
                    subscriptionCheck.data?.success &&
                    existingSubscription &&
                    existingSubscription.status === "active" &&
                    existingSubscription.plan === plan
                ) {
                    alert(
                        t("subscriptionAlreadyActive", {
                            plan: t(plan.toLowerCase()),
                        })
                    );

                    setIsLoading(false);
                    navigate("/my");
                    return;
                }
            } catch (error) {
                if (error.response?.status !== 404) {
                    throw error;
                }
            }

            // STEP 3: CREATE RAZORPAY ORDER
            const orderResponse = await axios.post(
                `${API}/api/razorpay/create-order`,
                {
                    amount: totalAmount,
                    plan,
                    billingCycle,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!orderResponse.data?.success) {
                throw new Error(
                    orderResponse.data?.message ||
                    t("unableToCreateRazorpayOrder")
                );
            }

            const order = orderResponse.data?.order;

            if (!order?.id) {
                throw new Error(t("razorpayOrderNotCreated"));
            }

            // STEP 4: RAZORPAY OPTIONS
            const options = {
                key: "rzp_test_TOb9YUncoMWr6x",

                amount: order.amount,
                currency: order.currency || "INR",

                name: "SubFlow",

                description: t("razorpayPlanDescription", {
                    plan: t(plan.toLowerCase()),
                }),

                order_id: order.id,

                prefill: {
                    name: user?.name || "",
                    email: user?.email || "",
                    contact: user?.phone || "",
                },

                notes: {
                    plan,
                    billingCycle,
                },

                theme: {
                    color: "#4F46E5",
                },

                // STEP 5: PAYMENT SUCCESS
                handler: async function (response) {
                    try {
                        console.log("Payment Response:", {
                            orderId: response.razorpay_order_id,
                            paymentId: response.razorpay_payment_id,
                        });

                        // VERIFY PAYMENT
                        const verifyResponse = await axios.post(
                            `${API}/api/razorpay/verify`,
                            {
                                razorpay_order_id:
                                    response.razorpay_order_id,

                                razorpay_payment_id:
                                    response.razorpay_payment_id,

                                razorpay_signature:
                                    response.razorpay_signature,
                            },
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );

                        if (!verifyResponse.data?.success) {
                            throw new Error(
                                verifyResponse.data?.message ||
                                t("paymentVerificationFailed")
                            );
                        }

                        console.log(
                            "Payment verified successfully"
                        );

                        // STEP 6: SAVE SUBSCRIPTION IN DATABASE
                        const subscriptionResponse =
                            await axios.post(
                                `${API}/api/subscription`,
                                {
                                    plan,

                                    // Base subscription amount (GST excluded)
                                    amount: selectedAmount,

                                    paymentId:
                                        response.razorpay_payment_id,

                                    orderId:
                                        response.razorpay_order_id,

                                    billingCycle,
                                },
                                {
                                    headers: {
                                        Authorization: `Bearer ${token}`,
                                    },
                                }
                            );

                        console.log(
                            "Subscription Response:",
                            subscriptionResponse.data
                        );

                        if (!subscriptionResponse.data?.success) {
                            throw new Error(
                                subscriptionResponse.data?.message ||
                                t("subscriptionActivationFailed")
                            );
                        }

                        alert(
                            t("subscriptionActivatedSuccessfully", {
                                plan: t(plan.toLowerCase()),
                            })
                        );

                        navigate("/my");

                    } catch (error) {
                        console.error(
                            "Payment Handler Error:",
                            error.response?.data || error.message
                        );

                        alert(
                            error.response?.data?.message ||
                            error.message ||
                            t("paymentVerificationFailed")
                        );

                        setIsLoading(false);
                    }
                },

                // MODAL CLOSED
                modal: {
                    ondismiss: function () {
                        console.log(
                            "Razorpay payment window closed"
                        );
                        setIsLoading(false);
                    },
                },
            };

            // STEP 7: OPEN RAZORPAY
            if (!window.Razorpay) {
                throw new Error(t("razorpayNotAvailable"));
            }

            const razorpay = new window.Razorpay(options);

            // PAYMENT FAILED
            razorpay.on("payment.failed", function (response) {
                console.error(
                    "Payment Failed:",
                    response.error
                );

                alert(
                    response.error?.description ||
                    t("paymentFailed")
                );

                setIsLoading(false);
            });

            razorpay.open();

        } catch (error) {
            console.error(
                "Payment Error:",
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                error.message ||
                t("paymentCreationError")
            );

            setIsLoading(false);
        }
    };

    // UI
    return (
        <div className="M0">

            {/* NAVBAR */}
            <div className="u1">
                <div className="n">
                    <div className="main">
                        <h1>SubFlow</h1>

                        <div className="se">
                            <input
                                className="n0"
                                type="text"
                                placeholder={t("searchPlaceholder")}
                            />

                            <div className="icon">
                                <TiMessages
                                    size={38}
                                    color="black"
                                />

                                <IoMdNotificationsOutline
                                    size={38}
                                    color="black"
                                />

                                <FaCircleQuestion
                                    size={34}
                                    color="black"
                                />

                                <div
                                    className="profile-avatar"
                                    title={getProfileName()}
                                >
                                    {getProfileInitial()}
                                </div>

                                <h3 className="n10">
                                    {getProfileName()}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SIDEBAR */}
            <div className="s">
                <Sidebar />
            </div>

            {/* MAIN CONTENT */}
            <div className="u2">
                <div className="M1">

                    <div className="M2">
                        <h1>
                            {t("subscribeToPlan", {
                                plan: t((plan || "").toLowerCase()),
                            })}
                        </h1>

                        <p>{t("subscribeIntro")}</p>
                    </div>

                    {/* PLAN CARD */}
                    <div className="M3">
                        <h1 className="z1">
                            {t("planWithName", {
                                plan: t((plan || "").toLowerCase()),
                            })}
                        </h1>

                        <h1 className="z2">₹{price}</h1>
                        <span>{t("perMonth")}</span>

                        <div className="M4">
                            {features.map((feature, index) => (
                                <h1
                                    key={index}
                                    className={`h${index + 1}`}
                                >
                                    {t(feature)}
                                </h1>
                            ))}
                        </div>
                    </div>

                    {/* BILLING */}
                    <div className="p7">
                        <h2 className="o0">
                            {t("chooseBillingCycle")}
                        </h2>
                    </div>

                    <div className="M5">

                        <div
                            className={`M6 ${
                                billingCycle === "monthly"
                                    ? "selected"
                                    : ""
                            }`}
                            onClick={() => setBillingCycle("monthly")}
                        >
                            <h1 className="p1">
                                {t("monthly")}
                            </h1>

                            <div className="p3">
                                <h1 className="p2">₹{price}</h1>
                                <span className="p4">
                                    {t("perMonth")}
                                </span>
                            </div>
                        </div>

                        <div
                            className={`M6 ${
                                billingCycle === "yearly"
                                    ? "selected"
                                    : ""
                            }`}
                            onClick={() => setBillingCycle("yearly")}
                        >
                            <h1 className="p1">
                                {t("yearly")}
                            </h1>

                            <div className="p3">
                                <h1 className="p2">
                                    ₹{yearlyAmount}
                                </h1>
                                <span className="p4">
                                    {t("perYear")}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* PAYMENT METHOD */}
                    <div className="p8">
                        <h2 className="o0">
                            {t("paymentMethod")}
                        </h2>
                    </div>

                    <div className="M7">
                        <div className="M8">
                            <ul className="o">
                                <li>
                                    {t("razorpayPaymentMethods", {
                                        methods: paymentMethods.join(", "),
                                    })}
                                </li>
                            </ul>

                            <h3>{t("razorpay")}</h3>
                        </div>
                    </div>

                    {/* PAYMENT BUTTON */}
                    <div className="M11">
                        <button
                            className="pay-btn"
                            onClick={handlePayment}
                            disabled={isLoading}
                        >
                            {isLoading
                                ? t("processing")
                                : t("proceedToPayment")}
                        </button>
                    </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="another1">

                    <div className="another2">
                        <div className="B1">

                            <h1 className="order">
                                {t("orderSummary")}
                            </h1>

                            <div className="an1">
                                <h3>{t("plan")}</h3>
                                <h2>
                                    {t("planWithName", {
                                        plan: t((plan || "").toLowerCase()),
                                    })}
                                </h2>
                            </div>

                            <div className="an1">
                                <h3>{t("billingCycle")}</h3>
                                <h2>
                                    {billingCycle === "monthly"
                                        ? t("monthly")
                                        : t("yearly")}
                                </h2>
                            </div>

                            <div className="an1">
                                <h3>{t("subtotal")}</h3>
                                <h2>₹{selectedAmount}</h2>
                            </div>

                            <div className="an1">
                                <h3>{t("taxWithGst")}</h3>
                                <h2>₹{gst}</h2>
                            </div>

                            <div className="an1">
                                <h3>{t("total")}</h3>
                                <h2>₹{totalAmount}</h2>
                            </div>

                            <div className="ano">
                                <p>
                                    {t("securePaymentsPoweredBy")}{" "}
                                    <b>Razorpay</b>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="n1">
                        <h1 className="n3">
                            {t("whatYouGetWithPlan", {
                                plan: t((plan || "").toLowerCase()),
                            })}
                        </h1>

                        {features.map((feature, index) => (
                            <p key={index}>{t(feature)}</p>
                        ))}
                    </div>

                    <div className="n2">
                        <p>{t("cancelOrChangePlanAnytime")}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubscribePage;
