const mongoose = require("mongoose");

const blacklistTTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required"],
        index: true
    },
    // MongoDB deletes the document 1 day after it was created (the same lifetime as the token)
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24
    }
})

const blacklistTokenModel = mongoose.model("blacklistTokens",blacklistTTokenSchema);

module.exports = blacklistTokenModel;