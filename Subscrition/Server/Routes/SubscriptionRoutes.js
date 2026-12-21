import express from "express";

import {
    createSubscription,
    getMySubscription,
    getPaymentHistory,
    DownloadInvoice
} from "../controller/subscriptionController.js";

import { protect } from "../middleware/authmiddleware.js";

const router = express.Router();

router.post("/", protect, createSubscription);

router.get("/my-subscription", protect, getMySubscription);

router.get("/Paymenthistory", protect, getPaymentHistory);

router.get(
    "/DownloadInvoice/:paymentId",
    protect,
    DownloadInvoice
);

export default router;