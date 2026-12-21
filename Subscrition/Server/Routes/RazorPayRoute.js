import express from "express";
import {
    createOrder,
    VerifyPayment
} from "../controller/razorpaycontroller.js";

const router = express.Router();

router.post("/create-order", createOrder);

router.post("/verify", VerifyPayment);

export default router;