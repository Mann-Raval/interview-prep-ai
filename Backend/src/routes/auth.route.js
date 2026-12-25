const { Router } = require("express")
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middlewares/auth.middleware")

function createAuthRouter(limiters) {
    const authRouter = Router()

    /** POST /api/auth/register */
    authRouter.post("/register", limiters.auth, authController.registerUserController)

    /** POST /api/auth/login */
    authRouter.post("/login", limiters.auth, authController.loginUserController)

    /** POST /api/auth/logout */
    authRouter.post("/logout", authController.logoutUserController)

    /** GET /api/auth/get-me */
    authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController)

    return authRouter
}

module.exports = createAuthRouter
