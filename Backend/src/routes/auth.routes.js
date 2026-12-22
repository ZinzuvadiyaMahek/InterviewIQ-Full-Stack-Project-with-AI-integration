const express = require("express");
const authRouter = express.Router();
const authController = require("../controllers/auth.controller.js");
const authUserMiddleware = require("../middlewares/auth.middleware.js");

/**
 * @route POST api/auth/register
 * @description register a new user.
 * @access public
 */
authRouter.post("/register" , authController.registerUserController);

/**
 * @route POST api/auth/login
 * @description login user.
 * @access public
 */
authRouter.post("/login" , authController.loginUserController);

/**
 * @route GET api/auth/logout
 * @description clear token from the cookie and add that token into token blacklist.
 * @access public
 */
authRouter.get("/logout" , authController.logoutUserController);

/**
 * @route GET api/auth/get-me
 * @description get current logged-in user details
 * @access private
 */
authRouter.get("/get-me" , authUserMiddleware.authUser , authController.getmeUserController)

module.exports = authRouter;