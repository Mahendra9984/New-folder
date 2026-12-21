import express from "express";

import {
    createQuestion,
    getQuestion,
    getQuestions,
    QuestionVote,
    closeQuestion,
    reportQuestion
} from "../controller/questioncontroller.js";

import { protect } from "../middleware/authmiddleware.js";
import { requireReputation } from "../middleware/Reputationmiddleware.js";

const router = express.Router();

router.post("/", protect, createQuestion);

router.post("/vote", protect, QuestionVote);

// Minimum 250 reputation required for close vote
router.post("/close/:questionId", protect,  requireReputation(250), closeQuestion);

router.post( "/report/:questionId", protect, requireReputation(500), reportQuestion);

router.get("/", getQuestion);

router.get("/my", protect, getQuestions);

export default router;
