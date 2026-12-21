
import express from "express";

import {
    postAnswer,
    getAnswers,
    upvoteAnswer,
    downvoteAnswer,
    acceptAnswer,
    deleteAnswer,
    transferReputation,
    adminDeleteAnswer,
    getTransferHistory
} from "../controller/answerController.js";

import { protect } from "../middleware/authmiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Post answer
router.post("/", protect, postAnswer);

// Transfer reputation
router.post("/transfer", protect, transferReputation);

// Get reputation transfer history
// IMPORTANT: Keep this before /:questionId
router.get("/transfer-history", protect, getTransferHistory);

// Get answers for a question
router.get("/:questionId", getAnswers);

// Upvote answer
router.put("/upvote/:answerId", protect, upvoteAnswer);

// Downvote answer
router.put("/downvote/:answerId", protect, downvoteAnswer);

// Accept answer
router.put("/accept/:answerId", protect, acceptAnswer);

// User deletes own answer (-5)
router.delete("/:answerId", protect, deleteAnswer);

// Admin deletes any answer (-10)
router.delete(
    "/admin/:answerId",
    protect,
    adminOnly,
    adminDeleteAnswer
);

export default router;
