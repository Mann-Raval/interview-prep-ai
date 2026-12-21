const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const blacklistTokenModel = require("../models/blacklist.model")
/**
 * 
 * @name registerUserController
 * @description Controller to register a new user
 * @access public
 */

async function registerUserController(req,res) {
    const {username,email,password} = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({message : "Please provide all required fields"})
    }

    const isUserAlreadyRegistered = await userModel.findOne({
        $or : [
            {username : username},
            {email : email}
        ]
    })

    if (isUserAlreadyRegistered) {
        return res.status(400).json({message : "User already registered"})
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await new userModel({
        username : username,
        email : email,
        password : hashedPassword
    }).save()

    const token = jwt.sign({id : user._id, username: user.username},process.env.JWT_SECRET,{expiresIn : "1d"})
    res.cookie("token", token, { httpOnly: true, secure: true })
    res.status(201).json({message : "User registered successfully",
        id : user._id,
        username : user.username,
        email : user.email
    })
}

/**
 * @name loginUserController
 * @description Controller to login a user
 * @access public
 */

async function loginUserController(req,res) {
    const {email,password} = req.body;
    const user = await userModel.findOne({email : email})

    if (!user) {
        return res.status(400).json({message : "User not found"})
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({message : "Invalid email orpassword"})
    }

    const token = jwt.sign({id : user._id, username: user.username},process.env.JWT_SECRET,{expiresIn : "1d"})
    res.cookie("token", token, { httpOnly: true, secure: true })
    res.status(200).json({message : "User logged in successfully",
        id : user._id,
        username : user.username,
        email : user.email
    }) 
}

/**
 * @name logoutUserController
 * @description Controller to logout a user
 * @access public
 */

async function logoutUserController(req,res) {
    const {token} = req.cookies;
    if (!token) {
        return res.status(400).json({message : "No token found"})
    }
    await blacklistTokenModel.create({token : token})
    res.clearCookie("token")
    res.status(200).json({message : "User logged out successfully"})
}

/**
 * @name getMeController
 * @description Controller to get current logged in user details
 * @access private
 */

async function getMeController(req,res) {
    const userId = req.user.id;
    const user = await userModel.findById(req.user.id)
    res.status(200).json({message : "User details fetched successfully", 
        user:{
        id : user._id,
        username : user.username,
        email : user.email
    }})
}
module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}