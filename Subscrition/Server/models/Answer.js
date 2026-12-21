import mongoose from "mongoose";
const answerSchema = new mongoose.Schema(
    {
        // Kis question ka answer hai
        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            required: true
        },

        // Kis user ne answer diya
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Answer ka content
        content: {
            type: String,
            required: true,
            trim: true
        },

        // Answer par upvote karne wale users
        upvotes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        // Answer par downvote karne wale users
        downvotes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],
        upvoteRewardGiven: {
            type: Boolean,
            default: false
        },

        // Answer accepted hai ya nahi
        isAccepted: {
            type: Boolean,
            default: false
        },

        // Answer accept hone ka time
        acceptedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);
const Answer = mongoose.model("Answer", answerSchema);

export default Answer;