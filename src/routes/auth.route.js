const {Router} = require("express");
const authController = require("../controllers/auth.controller")
const authRouter = Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access public
 */
authRouter.post("/register",authController.registerUserController)

/**
 * @route POST /api/auth/login
 * @description Login a user
 * @access public
 */
authRouter.post("/login",authController.loginUserController)

/**
 * @route POST /api/auth/logout
 * @description Logout a user
 * @access public
 */
authRouter.post("/logout",authController.logoutUserController)

module.exports = authRouter