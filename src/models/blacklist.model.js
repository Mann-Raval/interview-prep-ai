const mongoose = require("mongoose");

const blacklistTTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required"]
    }
},{
    timestamps: true
})

const blacklistTokenModel = mongoose.model("blacklistTokens",blacklistTTokenSchema);

module.exports = blacklistTokenModel;