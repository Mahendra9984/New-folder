import Subscription from "../models/Subscription.js";
import Question from "../models/Question.js";
import { saveFailedLogin } from "./SecurityController.js";
import User from "../models/User.js";




export const closeQuestion = async (req, res) => {
    try {
        const { questionId } = req.params;
        const userId = req.user;

        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found"
            });
        }

        if (question.isClosed) {
            return res.status(400).json({
                success: false,
                message: "Question is already closed"
            });
        }

        if (question.user.toString() === userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "Question owner cannot close vote"
            });
        }

        const alreadyVoted = question.closeVotes.some(
            id => id.toString() === userId.toString()
        );

        if (alreadyVoted) {
            return res.status(400).json({
                success: false,
                message: "You have already voted"
            });
        }

        question.closeVotes.push(userId);

        if (question.closeVotes.length >= 3) {
            question.isClosed = true;
            question.closedAt = new Date();
        }

        await question.save();

        return res.status(200).json({
            success: true,
            message: question.isClosed
                ? "Question closed successfully"
                : "Close vote added successfully",
            totalCloseVotes: question.closeVotes.length,
            isClosed: question.isClosed
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// report question

export const reportQuestion = async (req, res) => {
    try {
        const { reason } = req.body;
        const questionId = req.params.questionId;
        const userId = req.user;

        if (!reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Report reason is required"
            });
        }

        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({
                success: false,
                message: "Question not found"
            });
        }

        const alreadyReported = question.reports.some(
            report => report.user.toString() === userId.toString()
        );

        if (alreadyReported) {
            return res.status(400).json({
                success: false,
                message: "You have already reported this question"
            });
        }

        question.reports.push({
            user: userId,
            reason: reason.trim()
        });

        await question.save();

        return res.status(200).json({
            success: true,
            message: "Question reported successfully",
            totalReports: question.reports.length
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




// CREATE QUESTION

export const createQuestion = async (req, res) => {
    try {
        const { title, description } = req.body;
        const userId = req.user;

        // Check required fields
        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: "title and description are required"
            });
        }

        // Find active subscription
        const subscription = await Subscription.findOne({
            user: userId,
            status: "active"
        });

        // If no active subscription
        const plan = subscription?.plan || "Free";

        // Daily Question Limit
        const limits = {
            Free: 1,
            Bronze: 5,
            Silver: 15
        };

        // Start of today
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        // End of today
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        // Count today's questions
        const questionCount = await Question.countDocuments({
            user: userId,
            createdAt: {
                $gte: startOfToday,
                $lte: endOfToday
            }
        });

        // Debug logs
        console.log("USER:", userId);
        console.log("SUBSCRIPTION:", subscription);
        console.log("PLAN:", plan);
        console.log("TODAY QUESTION COUNT:", questionCount);

        // GOLD = UNLIMITED
        if (plan !== "Gold") {
            const limit = limits[plan];

            if (questionCount >= limit) {
                return res.status(429).json({
                    success: false,
                    message: `Daily Question limit reached for ${plan} plan`,
                    plan,
                    limit,
                    used: questionCount
                });
            }
        }

        // Create question
        const question = await Question.create({
            user: userId,
            title,
            description
        });

        return res.status(201).json({
            success: true,
            message: "Question Posted Successfully",
            question
        });

    } catch (error) {
        console.error("Create Question Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create the Question"
        });
    }
};


// GET ALL QUESTIONS

export const getQuestion = async (req, res) => {
    try {
        const questions = await Question.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            questions
        });

    } catch (error) {
        console.error("Get Questions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch questions"
        });
    }
};


// GET MY QUESTIONS

export const getQuestions = async (req, res) => {
    try {
        const questions = await Question.find({
            user: req.user
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            questions
        });

    } catch (error) {
        console.error("Get My Questions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your questions"
        });
    }
};

// question upvaote
export const QuestionVote = async (req, res) => {
    try {
const {questionId, type} = req.body;
const userId = req.user;
 if(!["up" ,"down"].includes(type)){
    return res.status(400).json({
        success:false,
        message:"Invalid vote type"
    });

 }

 const question = await Question.findById(questionId);
 if(!question){
    return res.status(400).json({
        success:false,
        message:"Question not found "
    });
 }

 const alreadyUpvoted = question.upvotes.some(
    id=> id.toString() === userId.toString()
 );
 const alreadyDownVoted = question.downvotes.some(
    id => id.toString() === userId.toString()
 );
 if(type === "up"){
    if(alreadyUpvoted){
        question.upvotes.pull(userId)
    }else{
        question.downvotes.pull(userId);
        question.upvotes.push(userId);
    }

 }else{
    if(alreadyDownVoted){
        question.downvotes.pull(userId);
    }else{
        question.upvotes.pull(userId);
        question.downvotes.push(userId);
    }
 }
        // Give +2 reputation when question reaches 10 upvotes
        if (
            question.upvotes.length >= 10 &&
            !question.upvoteRewardGiven
        ) {
            await User.updateOne(
                { _id: question.user },
                { $inc: { reputation: 2 } }
            );

            question.upvoteRewardGiven = true;
        }

 await question.save();

 return res.status(200).json({
    success:true,
    message:"Voteds updated successfully",
    upvotes:question.upvotes.length,
    downvotes:question.downvotes.length,
    userVote:question.upvotes.some(
        id => id.toString() === userId.toString() 
    )
    ?"up"
    :question.downvotes.some(
        id => id.toString() === userId.toString()
    )
    ? "down"
    :null
 });

    } catch (error) {
console.log("Vote question error", error.message)

return res.status(500).json({
    success:false,
    message:error.message
});
    }
}