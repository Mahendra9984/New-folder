import mongoose from "mongoose"

const SubscriptionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true

    },

    plan: {
        type: String,
        enum:["Free", "Bronze", "Silver", "Gold"],
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    paymentId: {
        type: String,
        default:null
    },

    orderId: {
        type: String,
        default:null
    },

    status: {
        type: String,
        enum:["active", "expired","cancelled"],
        default:"active"
    },

    startDate: {
        type: Date,
        default:Date.now
    },

    expiryDate: {
        type: Date,
        default:null
    }
});


export default mongoose.model("Subscription", SubscriptionSchema);