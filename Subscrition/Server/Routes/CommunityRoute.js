
import express from "express";

import {
    comment,
    createPost,
    Delete,
    getPost,
    like,
    searchPost,
    updatePost
} from "../controller/communtiyController.js";

import { protect } from "../middleware/authmiddleware.js";
import { requireReputation } from "../middleware/Reputationmiddleware.js";

const router = express.Router();

// Create community post
router.post("/create", protect, createPost);

// update the post
router.put("/update/:id",  protect,requireReputation(100), updatePost);

// Get community posts
router.get("/get", protect, getPost);

// Like post
router.post("/like/:id", protect, like);

// Comment requires minimum 50 reputation
router.post(
    "/comment/:id",
    protect,
    requireReputation(50),
    comment
);

// Delete post
router.delete("/Delete/:id", protect, Delete);

// Search posts
router.get("/Search", protect, searchPost);

export default router;
