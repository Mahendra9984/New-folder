import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        upvotes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        downvotes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        upvoteRewardGiven: {
            type: Boolean,
            default: false
        },

        // Close Vote System
        closeVotes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        isClosed: {
            type: Boolean,
            default: false
        },

        closedAt: {
            type: Date,
            default: null
        },

        // Report System
        reports: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            },
            reason: {
                type: String,
                required: true,
                trim: true
            },
            reportedAt: {
                type: Date,
                default: Date.now
            }
        }]
    },
    {
        timestamps: true
    }
);

const Question = mongoose.model("Question", questionSchema);

export default Question;
