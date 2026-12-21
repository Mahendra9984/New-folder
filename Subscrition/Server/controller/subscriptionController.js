import "dotenv/config";

import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import PDFDocument from "pdfkit";
import nodemailer from "nodemailer";

// =====================================================
// EMAIL TRANSPORTER
// =====================================================

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// =====================================================
// GENERATE INVOICE PDF BUFFER
// =====================================================

const generateInvoiceBuffer = (subscription) => {
    return new Promise((resolve, reject) => {

        const doc = new PDFDocument({
            margin: 50
        });

        const chunks = [];

        // PDF data collect hoga
        doc.on("data", (chunk) => {
            chunks.push(chunk);
        });

        // PDF complete hone par Buffer banega
        doc.on("end", () => {
            const buffer = Buffer.concat(chunks);
            resolve(buffer);
        });

        // PDF error
        doc.on("error", (error) => {
            reject(error);
        });

        // =====================================================
        // INVOICE HEADER
        // =====================================================

        doc
            .fontSize(28)
            .font("Helvetica-Bold")
            .text("SubFlow", {
                align: "center"
            });

        doc.moveDown(2);

        // =====================================================
        // INVOICE INFORMATION
        // =====================================================

        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Invoice ID: ${subscription._id}`
            );

        doc.text(
            `Invoice Date: ${
                subscription.startDate
                    ? new Date(
                        subscription.startDate
                    ).toLocaleDateString("en-IN")
                    : "N/A"
            }`
        );

        doc.text(
            `Payment ID: ${
                subscription.paymentId || "N/A"
            }`
        );

        doc.text(
            `Order ID: ${
                subscription.orderId || "N/A"
            }`
        );

        doc.moveDown(2);

        // =====================================================
        // BILLING INFORMATION
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text("Billing Information");

        doc.moveDown(0.5);

        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Name: ${
                    subscription.user?.name || "N/A"
                }`
            );

        doc.text(
            `Email: ${
                subscription.user?.email || "N/A"
            }`
        );

        doc.text(
            `Phone: ${
                subscription.user?.phone || "N/A"
            }`
        );

        doc.text(
            `Address: ${
                subscription.user?.address || "N/A"
            }`
        );

        doc.moveDown(2);

        // =====================================================
        // SUBSCRIPTION DETAILS
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text("Subscription Details");

        doc.moveDown(0.5);

        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Plan: ${subscription.plan}`
            );

        doc.text(
            `Billing Cycle: ${
                subscription.billingCycle || "Monthly"
            }`
        );

        doc.text(
            `Start Date: ${
                subscription.startDate
                    ? new Date(
                        subscription.startDate
                    ).toLocaleDateString("en-IN")
                    : "N/A"
            }`
        );

        doc.text(
            `Expiry Date: ${
                subscription.expiryDate
                    ? new Date(
                        subscription.expiryDate
                    ).toLocaleDateString("en-IN")
                    : "N/A"
            }`
        );

        doc.text(
            `Status: ${subscription.status}`
        );

        doc.moveDown(2);

        // =====================================================
        // PAYMENT DETAILS
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text("Payment Details");

        doc.moveDown(0.5);

        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Amount Paid: Rs.${subscription.amount}`
            );

        doc.text("Payment Status: Paid");

        doc.moveDown(2);

        // =====================================================
        // TOTAL
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text(
                `Total Paid: Rs.${subscription.amount}`,
                {
                    align: "right"
                }
            );

        doc.moveDown(3);

        // =====================================================
        // FOOTER
        // =====================================================

        doc
            .fontSize(10)
            .font("Helvetica")
            .text(
                "Thank you for choosing SubFlow.",
                {
                    align: "center"
                }
            );

        doc.text(
            "This is a computer generated invoice.",
            {
                align: "center"
            }
        );

        // PDF complete
        doc.end();
    });
};


// =====================================================
// CREATE SUBSCRIPTION
// =====================================================

export const createSubscription = async (req, res) => {

    try {

        const {
            plan,
            amount,
            paymentId,
            orderId,
            billingCycle
        } = req.body;


        // =====================================================
        // CHECK REQUIRED FIELDS
        // =====================================================

        if (
            !plan ||
            !amount ||
            !paymentId ||
            !orderId ||
            !billingCycle
        ) {
            return res.status(400).json({
                success: false,
                message: "Some subscription details are missing"
            });
        }


        // =====================================================
        // CHECK BILLING CYCLE
        // =====================================================

        if (
            billingCycle !== "monthly" &&
            billingCycle !== "yearly"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid billing cycle"
            });
        }


        // =====================================================
        // CHECK EXISTING ACTIVE SUBSCRIPTION
        // =====================================================

        const existingSubscription =
            await Subscription.findOne({
                user: req.user,
                status: "active"
            });

        if (existingSubscription) {
            return res.status(409).json({
                success: false,
                message: "Your Subscription is Active",
                subscription: existingSubscription
            });
        }


        // =====================================================
        // CALCULATE DATES
        // =====================================================

        const startDate = new Date();

        const expiryDate = new Date(startDate);

        if (billingCycle === "monthly") {

            expiryDate.setMonth(
                expiryDate.getMonth() + 1
            );

        } else {

            expiryDate.setFullYear(
                expiryDate.getFullYear() + 1
            );

        }


        // =====================================================
        // CREATE SUBSCRIPTION
        // =====================================================

        const subscription =
            await Subscription.create({

                user: req.user,

                plan,

                amount,

                paymentId,

                orderId,

                billingCycle,

                startDate,

                expiryDate,

                status: "active"
            });


        // =====================================================
        // GET USER DETAILS FOR EMAIL + INVOICE
        // =====================================================

        const populatedSubscription =
            await Subscription.findById(
                subscription._id
            ).populate(
                "user",
                "name email phone address"
            );


        // =====================================================
        // SEND CONFIRMATION EMAIL
        // =====================================================

        let emailSent = false;

        try {

            // Generate invoice PDF as Buffer
            const invoiceBuffer =
                await generateInvoiceBuffer(
                    populatedSubscription
                );


            // Send email
            await transporter.sendMail({

                from: process.env.EMAIL_USER,

                to: populatedSubscription.user.email,

                subject:
                    `SubFlow ${populatedSubscription.plan} Subscription Payment Successful`,

                html: `
                    <div style="font-family: Arial, sans-serif; line-height: 1.6;">

                        <h2>Payment Successful 🎉</h2>

                        <p>
                            Hello
                            <strong>
                                ${populatedSubscription.user.name}
                            </strong>,
                        </p>

                        <p>
                            Your
                            <strong>
                                ${populatedSubscription.plan}
                            </strong>
                            subscription has been successfully activated.
                        </p>

                        <hr>

                        <p>
                            <strong>Plan:</strong>
                            ${populatedSubscription.plan}
                        </p>

                        <p>
                            <strong>Amount Paid:</strong>
                            ₹${populatedSubscription.amount}
                        </p>

                        <p>
                            <strong>Payment ID:</strong>
                            ${populatedSubscription.paymentId}
                        </p>

                        <p>
                            <strong>Order ID:</strong>
                            ${populatedSubscription.orderId}
                        </p>

                        <p>
                            <strong>Billing Cycle:</strong>
                            ${populatedSubscription.billingCycle}
                        </p>

                        <p>
                            <strong>Subscription Start:</strong>
                            ${new Date(
                                populatedSubscription.startDate
                            ).toLocaleDateString("en-IN")}
                        </p>

                        <p>
                            <strong>Renewal Date:</strong>
                            ${new Date(
                                populatedSubscription.expiryDate
                            ).toLocaleDateString("en-IN")}
                        </p>

                        <p>
                            <strong>Status:</strong>
                            Active
                        </p>

                        <hr>

                        <p>
                            Your invoice is attached to this email.
                        </p>

                        <p>
                            Thank you for choosing
                            <strong>SubFlow</strong>.
                        </p>

                    </div>
                `,

                attachments: [
                    {
                        filename:
                            `invoice-${populatedSubscription._id}.pdf`,

                        content: invoiceBuffer,

                        contentType: "application/pdf"
                    }
                ]
            });


            emailSent = true;

            console.log(
                "✅ Subscription confirmation email sent to:",
                populatedSubscription.user.email
            );

        } catch (emailError) {

            console.error(
                "❌ Confirmation email failed:",
                emailError
            );

        }


        // =====================================================
        // SUCCESS RESPONSE
        // =====================================================

        return res.status(201).json({

            success: true,

            message:
                emailSent
                    ? "Subscription created and confirmation email sent successfully"
                    : "Subscription created successfully, but confirmation email could not be sent",

            subscription,

            emailSent

        });


    } catch (error) {

        console.error(
            "Create Subscription Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Subscription creation failed"

        });

    }

};


// =====================================================
// GET MY SUBSCRIPTION
// =====================================================

export const getMySubscription = async (req, res) => {

    try {

        const subscription =
            await Subscription.findOne({
                user: req.user
            })
            .sort({
                startDate: -1
            })
            .populate(
                "user",
                "name email phone address"
            );


        // =====================================================
        // SUBSCRIPTION NOT FOUND
        // =====================================================

        if (!subscription) {

            return res.status(404).json({

                success: false,

                message:
                    "Subscription not found"

            });

        }


        // =====================================================
        // CHECK EXPIRY
        // =====================================================

        const now = new Date();

        if (
            subscription.status === "active" &&
            subscription.expiryDate &&
            subscription.expiryDate <= now
        ) {

            subscription.status = "expired";

            await subscription.save();

        }


        // =====================================================
        // ACTIVE SUBSCRIPTION
        // =====================================================

        if (
            subscription.status === "active"
        ) {

            return res.status(200).json({

                success: true,

                message:
                    "Your subscription is active",

                subscription

            });

        }


        // =====================================================
        // EXPIRED / INACTIVE
        // =====================================================

        return res.status(404).json({

            success: false,

            message:
                "Your subscription is inactive",

            subscription

        });


    } catch (error) {

        console.error(
            "Get Subscription Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to fetch subscription"

        });

    }

};


// =====================================================
// GET PAYMENT HISTORY
// =====================================================

export const getPaymentHistory = async (req, res) => {

    try {

        const payments =
            await Subscription.find({
                user: req.user
            })
            .sort({
                startDate: -1
            });


        return res.json({

            success: true,

            payments

        });


    } catch (error) {

        console.error(
            "Payment History Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Payment History not fetched"

        });

    }

};


// =====================================================
// UPDATE PROFILE
// =====================================================

export const updateProfile = async (req, res) => {

    try {

        const {
            phone,
            address
        } = req.body;


        const user =
            await User.findById(req.user);


        if (!user) {

            return res.status(404).json({

                success: false,

                message:
                    "User not found"

            });

        }


        user.phone = phone || "";

        user.address = address || "";

        await user.save();


        return res.status(200).json({

            success: true,

            message:
                "Profile updated successfully"

        });


    } catch (error) {

        console.error(
            "Update Profile Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Profile update failed"

        });

    }

};


// =====================================================
// DOWNLOAD INVOICE
// =====================================================

export const DownloadInvoice = async (req, res) => {

    try {

        const {
            paymentId
        } = req.params;


        // =====================================================
        // FIND SUBSCRIPTION
        // =====================================================

        const subscription =
            await Subscription.findOne({

                _id: paymentId,

                user: req.user

            })
            .populate(
                "user",
                "name email phone address"
            );


        if (!subscription) {

            return res.status(404).json({

                success: false,

                message:
                    "Invoice not found"

            });

        }


        // =====================================================
        // CREATE PDF
        // =====================================================

        const doc =
            new PDFDocument({
                margin: 50
            });


        res.setHeader(
            "Content-Type",
            "application/pdf"
        );


        res.setHeader(
            "Content-Disposition",
            `attachment; filename=invoice-${subscription._id}.pdf`
        );


        doc.pipe(res);


        // =====================================================
        // INVOICE HEADER
        // =====================================================

        doc
            .fontSize(28)
            .font("Helvetica-Bold")
            .text(
                "SubFlow",
                {
                    align: "center"
                }
            );


        doc.moveDown(2);


        // =====================================================
        // INVOICE INFORMATION
        // =====================================================

        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Invoice ID: ${subscription._id}`
            );


        doc.text(
            `Invoice Date: ${
                subscription.startDate
                    ? new Date(
                        subscription.startDate
                    ).toLocaleDateString("en-IN")
                    : "N/A"
            }`
        );


        doc.text(
            `Payment ID: ${
                subscription.paymentId || "N/A"
            }`
        );


        doc.text(
            `Order ID: ${
                subscription.orderId || "N/A"
            }`
        );


        doc.moveDown(2);


        // =====================================================
        // BILLING INFORMATION
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text(
                "Billing Information"
            );


        doc.moveDown(0.5);


        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Name: ${
                    subscription.user?.name || "N/A"
                }`
            );


        doc.text(
            `Email: ${
                subscription.user?.email || "N/A"
            }`
        );


        doc.text(
            `Phone: ${
                subscription.user?.phone || "N/A"
            }`
        );


        doc.text(
            `Address: ${
                subscription.user?.address || "N/A"
            }`
        );


        doc.moveDown(2);


        // =====================================================
        // SUBSCRIPTION DETAILS
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text(
                "Subscription Details"
            );


        doc.moveDown(0.5);


        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Plan: ${subscription.plan}`
            );


        doc.text(
            `Billing Cycle: ${
                subscription.billingCycle || "Monthly"
            }`
        );


        doc.text(
            `Start Date: ${
                subscription.startDate
                    ? new Date(
                        subscription.startDate
                    ).toLocaleDateString("en-IN")
                    : "N/A"
            }`
        );


        doc.text(
            `Expiry Date: ${
                subscription.expiryDate
                    ? new Date(
                        subscription.expiryDate
                    ).toLocaleDateString("en-IN")
                    : "N/A"
            }`
        );


        doc.text(
            `Status: ${subscription.status}`
        );


        doc.moveDown(2);


        // =====================================================
        // PAYMENT DETAILS
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text(
                "Payment Details"
            );


        doc.moveDown(0.5);


        doc
            .fontSize(11)
            .font("Helvetica")
            .text(
                `Amount Paid: Rs.${subscription.amount}`
            );


        doc.text(
            "Payment Status: Paid"
        );


        doc.moveDown(2);


        // =====================================================
        // TOTAL
        // =====================================================

        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text(
                `Total Paid: Rs.${subscription.amount}`,
                {
                    align: "right"
                }
            );


        doc.moveDown(3);


        // =====================================================
        // FOOTER
        // =====================================================

        doc
            .fontSize(10)
            .font("Helvetica")
            .text(
                "Thank you for choosing SubFlow.",
                {
                    align: "center"
                }
            );


        doc.text(
            "This is a computer generated invoice.",
            {
                align: "center"
            }
        );


        // =====================================================
        // FINISH PDF
        // =====================================================

        doc.end();


    } catch (error) {

        console.error(
            "Download Invoice Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to generate invoice"

        });

    }

};
