import "dotenv/config";
import Razorpay from "razorpay";
import crypto from "crypto";

// ================= RAZORPAY INSTANCE =================

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ================= CREATE RAZORPAY ORDER =================

export const createOrder = async (req, res) => {
    try {
        console.log("=================================");
        console.log("CREATE ORDER API HIT");
        console.log("REQUEST BODY:", req.body);
        console.log("USER:", req.user);
        console.log("RAZORPAY KEY EXISTS:", !!process.env.RAZORPAY_KEY_ID);
        console.log("RAZORPAY SECRET EXISTS:", !!process.env.RAZORPAY_KEY_SECRET);

        const { amount, plan } = req.body;

        if (!amount || !plan) {
            return res.status(400).json({
                success: false,
                message: "Amount and Plan are required"
            });
        }

        const numericAmount = Number(amount);

        if (Number.isNaN(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid amount"
            });
        }

        const options = {
            amount: Math.round(numericAmount * 100),
            currency: "INR",
            receipt: `receipt_${ Date.now() } `
        };

        console.log("RAZORPAY ORDER OPTIONS:", options);

        const order = await razorpay.orders.create(options);

        console.log("RAZORPAY ORDER CREATED:", order.id);

        return res.status(200).json({
            success: true,
            message: "Razorpay order created successfully",
            order
        });

    } catch (error) {
        console.error("=================================");
        console.error("CREATE ORDER ERROR:", error);
        console.error("ERROR MESSAGE:", error.message);
        console.error("ERROR DESCRIPTION:", error.error?.description);
        console.error("=================================");

        return res.status(500).json({
            success: false,
            message:
                error.error?.description ||
                error.message ||
                "Failed to create the razorpay order"
        });
    }
};

// ================= VERIFY PAYMENT =================

export const VerifyPayment = async (req, res) => {
    try {
        console.log("VERIFY PAYMENT API HIT");
        console.log("VERIFY BODY:", req.body);

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details are missing"
            });
        }

        // ================= GENERATE SIGNATURE =================

        const generatedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                razorpay_order_id + "|" + razorpay_payment_id
            )
            .digest("hex");

        // ================= COMPARE SIGNATURE =================

        if (razorpay_signature !== generatedSignature) {
            return res.status(400).json({
                success: false,
                message: "Payment Verification failed"
            });
        }

        console.log("PAYMENT VERIFIED:", razorpay_payment_id);

        return res.status(200).json({
            success: true,
            message: "Payment Verified"
        });

    } catch (error) {
        console.error("VERIFY PAYMENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message:
                error.message ||
                "Payment Verification error"
        });
    }
};