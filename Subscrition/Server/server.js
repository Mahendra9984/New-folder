import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

import userRoutes from "./Routes/UserRoute.js";
import subscriptionRoutes from "./Routes/SubscriptionRoutes.js";
import razorpayRoutes from "./Routes/RazorPayRoute.js";
import questionRoutes from "./Routes/questionRoutes.js";
import CommunityRoute from "./Routes/CommunityRoute.js"
import answerRoutes from "./Routes/answerRoute.js";



const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/users", userRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/razorpay", razorpayRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/forgot-password", userRoutes);
app.use("/api/community", CommunityRoute);
app.use("/api/answers", answerRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Subscription Backend is running"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});