import ReputationTransfer from "../models/ReputationTransfer.js";
import Answer from "../models/Answer.js";
import Question from "../models/Question.js";
import User from "../models/User.js";

// Helper: Update reputation without going below zero

const updateReputation = async (userId, points) => {
    await User.updateOne(
        { _id: userId },
        {
            $inc: { reputation: points }
        }
    );

    await User.updateOne(
        { _id: userId, reputation: { $lt: 0 } },
        {
            $set: { reputation: 0 }
        }
    );
};

// POST ANSWER (+5)
export const postAnswer = async (req, res) => {
    try {
        const { questionId, content } = req.body;

        if (!questionId || !content?.trim()) {
            return res.status(400).json({
                message: "Question ID and answer are required"
            });
        }

        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        const answer = await Answer.create({
            question: questionId,
            user: req.user,
            content: content.trim()
        });

        await updateReputation(req.user, 5);

        res.status(201).json({
            message: "Answer posted. +5 reputation",
            answer
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// GET ANSWERS
export const getAnswers = async (req, res) => {
    try {
        const answers = await Answer.find({
            question: req.params.questionId
        })
            .populate("user", "name profilephoto reputation")
            .sort({ createdAt: -1 });

        res.status(200).json(answers);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// UPVOTE ANSWER

export const upvoteAnswer = async (req, res) => {
    try {
        const answer = await Answer.findById(req.params.answerId);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found"
            });
        }

        const userId = req.user;

        if (answer.user.toString() === userId) {
            return res.status(400).json({
                message: "Cannot vote on your own answer"
            });
        }

        if (answer.upvotes.some(id => id.toString() === userId)) {
            return res.status(400).json({
                message: "Already upvoted"
            });
        }

        const wasDownvoted = answer.downvotes.some(
            id => id.toString() === userId
        );

        answer.downvotes = answer.downvotes.filter(
            id => id.toString() !== userId
        );

        answer.upvotes.push(userId);

        // Restore previous downvote penalty
        if (wasDownvoted) {
            await updateReputation(answer.user, 2);
        }

        // Give +5 reward only once after reaching 5 upvotes
        if (
            answer.upvotes.length >= 5 &&
            !answer.upvoteRewardGiven
        ) {
            await updateReputation(answer.user, 5);
            answer.upvoteRewardGiven = true;
        }

        await answer.save();

        return res.json({
            success: true,
            message: "Answer upvoted successfully",
            answer
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DOWNVOTE ANSWER (-2)
export const downvoteAnswer = async (req, res) => {
    try {
        const answer = await Answer.findById(req.params.answerId);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found"
            });
        }

        const userId = req.user;

        if (answer.user.toString() === userId) {
            return res.status(400).json({
                message: "Cannot vote on your own answer"
            });
        }

        if (answer.downvotes.some(id => id.toString() === userId)) {
            return res.status(400).json({
                message: "Already downvoted"
            });
        }

        const wasUpvoted = answer.upvotes.some(
            id => id.toString() === userId
        );

        answer.upvotes = answer.upvotes.filter(
            id => id.toString() !== userId
        );

        answer.downvotes.push(userId);

        await answer.save();

        // Remove previous upvote reward if threshold is crossed downward
        if (wasUpvoted && answer.upvotes.length === 4) {
            await updateReputation(answer.user, -5);
        }

        await updateReputation(answer.user, -2);

        res.json({
            message: "Answer downvoted successfully",
            answer
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// ACCEPT ANSWER (+10)
export const acceptAnswer = async (req, res) => {
    try {
        const answer = await Answer.findById(req.params.answerId);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found"
            });
        }

        const question = await Question.findById(answer.question);

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        if (question.user.toString() !== req.user) {
            return res.status(403).json({
                message: "Only question owner can accept an answer"
            });
        }

        const previousAccepted = await Answer.findOne({
            question: answer.question,
            isAccepted: true
        });

        if (previousAccepted) {
            return res.status(400).json({
                message: "An answer is already accepted"
            });
        }

        answer.isAccepted = true;
        answer.acceptedAt = new Date();

        await answer.save();

        await updateReputation(answer.user, 10);

        res.json({
            message: "Answer accepted. +10 reputation",
            answer
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// DELETE OWN ANSWER (-5)
export const deleteAnswer = async (req, res) => {
    try {
        const answer = await Answer.findById(req.params.answerId);

        if (!answer) {
            return res.status(404).json({
                message: "Answer not found"
            });
        }

        if (answer.user.toString() !== req.user) {
            return res.status(403).json({
                message: "You can only delete your own answer"
            });
        }

        await Answer.findByIdAndDelete(answer._id);

        await updateReputation(answer.user, -5);

        res.json({
            message: "Answer deleted. -5 reputation"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};




// ADMIN DELETE ANSWER (-10)
export const adminDeleteAnswer = async (req, res) => {
    try {
        const answer = await Answer.findById(req.params.answerId);

        if (!answer) {
            return res.status(404).json({
                success: false,
                message: "Answer not found"
            });
        }

        await Answer.findByIdAndDelete(answer._id);

        await updateReputation(answer.user, -10);

        return res.status(200).json({
            success: true,
            message: "Answer removed by admin. -10 reputation"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




// TRANSFER REPUTATION
export const transferReputation = async (req, res) => {
    try {
        const { receiverId, points, reason } = req.body;
        const senderId = req.user;

        if (
            !receiverId ||
            !Number.isInteger(points) ||
            points <= 0 ||
            points > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid transfer details"
            });
        }

        if (!reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Transfer reason is required"
            });
        }

        if (senderId.toString() === receiverId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot transfer points to yourself"
            });
        }

        const sender = await User.findById(senderId);
        const receiver = await User.findById(receiverId);

        if (!sender || !receiver) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (sender.reputation <= 50) {
            return res.status(400).json({
                success: false,
                message: "You need more than 50 reputation points"
            });
        }

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const todayTransfers = await ReputationTransfer.aggregate([
            {
                $match: {
                    sender: sender._id,
                    createdAt: { $gte: startOfDay }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$points" }
                }
            }
        ]);

        const transferredToday = todayTransfers[0]?.total || 0;

        if (transferredToday + points > 100) {
            return res.status(400).json({
                success: false,
                message: "Daily transfer limit is 100 points"
            });
        }

        if (sender.reputation < points) {
            return res.status(400).json({
                success: false,
                message: "Insufficient reputation points"
            });
        }

        sender.reputation -= points;
        receiver.reputation += points;

        await sender.save();
        await receiver.save();

        await ReputationTransfer.create({
            sender: senderId,
            receiver: receiverId,
            points,
            reason: reason.trim()
        });

        return res.status(200).json({
            success: true,
            message: "Reputation transferred successfully",
            transferredPoints: points
        });

    } catch (error) {
        console.log("Transfer Reputation Error:", error);

        return res.status(500).json({
            success: false,
            message: "Reputation transfer failed"
        });
    }
};


// GET REPUTATION TRANSFER HISTORY
export const getTransferHistory = async (req, res) => {
    try {
        const userId = req.user;

        const history = await ReputationTransfer.find({
            $or: [
                { sender: userId },
                { receiver: userId }
            ]
        })
            .populate("sender", "name email")
            .populate("receiver", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalTransactions: history.length,
            history
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
