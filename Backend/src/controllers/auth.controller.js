const { z } = require("zod")
const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const blacklistTokenModel = require("../models/blacklist.model")
const AppError = require("../utils/AppError")
const { cookieOptions } = require("../utils/cookie")

// zod makes sure these are real strings (an object like {"$gt": ""} can never reach the database query)
const registerSchema = z.object({
    username: z.string().trim().min(3, "Username must be at least 3 characters.").max(30, "Username must be 30 characters or fewer."),
    email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters.").max(128, "Password is too long."),
})
const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email or password."),
    password: z.string().min(1, "Invalid email or password.").max(128),
})

function parseBody(schema, body) {
    const result = schema.safeParse(body)
    if (!result.success) throw new AppError(400, result.error.issues[0].message, "VALIDATION")
    return result.data
}

function issueToken(res, user) {
    const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "1d" })
    res.cookie("token", token, { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 })
}

const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email })

/**
 * @name registerUserController
 * @description Controller to register a new user
 * @access public
 */
async function registerUserController(req, res) {
    const { username, email, password } = parseBody(registerSchema, req.body)

    const existing = await userModel.findOne({ $or: [{ username }, { email }] })
    if (existing) throw new AppError(400, "User already registered", "USER_EXISTS")

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = await new userModel({ username, email, password: hashedPassword }).save()

    issueToken(res, user)
    res.status(201).json({ message: "User registered successfully", ...publicUser(user) })
}

/**
 * @name loginUserController
 * @description Controller to login a user
 * @access public
 */
async function loginUserController(req, res) {
    const { email, password } = parseBody(loginSchema, req.body)
    const user = await userModel.findOne({ email })

    // same message for "no such user" and "wrong password", so emails cannot be probed
    const valid = user && (await bcrypt.compare(password, user.password))
    if (!valid) throw new AppError(401, "Invalid email or password.", "BAD_CREDENTIALS")

    issueToken(res, user)
    res.status(200).json({ message: "User logged in successfully", ...publicUser(user) })
}

/**
 * @name logoutUserController
 * @description Controller to logout a user
 * @access public
 */
async function logoutUserController(req, res) {
    const { token } = req.cookies
    if (!token) throw new AppError(400, "No token found", "NO_TOKEN")
    await blacklistTokenModel.create({ token })
    res.clearCookie("token", cookieOptions())
    res.status(200).json({ message: "User logged out successfully" })
}

/**
 * @name getMeController
 * @description Controller to get current logged in user details
 * @access private
 */
async function getMeController(req, res) {
    const user = await userModel.findById(req.user.id)
    if (!user) throw new AppError(401, "User no longer exists.", "NO_USER")
    res.status(200).json({ message: "User details fetched successfully", user: publicUser(user) })
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController,
}
