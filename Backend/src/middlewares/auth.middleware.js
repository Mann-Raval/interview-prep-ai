const jwt = require("jsonwebtoken");
const blacklistTokenModel = require("../models/blacklist.model");

async function authUser(req,res,next){

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({message : "Token not provided"})
    }

    const isTokenBlacklisted = await blacklistTokenModel.findOne({token : token})

    if (isTokenBlacklisted) {
        return res.status(401).json({message : "Token is blacklisted"})
    }
    
    try{
        const decodedToken = jwt.verify(token,process.env.JWT_SECRET)
        req.user = decodedToken;
        next()
    }
    catch(err){
        return res.status(401).json({message : "Invalid token"})
    }
}

module.exports = {authUser};