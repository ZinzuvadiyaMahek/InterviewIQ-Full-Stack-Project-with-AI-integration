const userModel = require("../models/user.model.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model.js");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
};

/**
 * @name registerUserController
 * @description register a new user, expects username, email , password in the request body
 * @access public 
 */
async function registerUserController(req, res) {

    const { username, email, password } = req.body;   // fetch information of user from req.body.

    if (!username || !email || !password) {   // check if any one is not filled from username , email and password then send message.
        return res.status(400).json({
            message: "Please provide username, email & password"
        })
    }

    const isUserAlreadyExists = await userModel.findOne({    // if all information is filled then check that if this username or email already exists in that model database.
        $or: [{ username }, { email }]
    });

    if (isUserAlreadyExists) {   // if isUserAlreadyExists function returns true then check this username is exists or this email is exists in the database.
        if (isUserAlreadyExists.username == username) { // if username exists then send error messsage as username already exists.
            return res.status(400).json({
                message: "This username is already exists."
            });
        } else {    // otherwise send error message that email already exists.
            return res.status(400).json({
                message: "This email is already exists."
            });
        }
    }

    //create hash
    const hash = await bcrypt.hash(password, 10);

    // create new user with hash password.
    const user = await userModel.create({
        username,
        email,
        password: hash,
    });

    // make jwt token for the user.
    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token , cookieOptions);

    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name loginUserController
 * @description login user using their email and password.
 * @access public 
 */
async function loginUserController(req, res) {

    const { email, password } = req.body;    // fetch email and password from req.body

    // check both are filled or not.
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password both are necessary to fill."
        })
    }

    // find user in database based on its email.
    const user = await userModel.findOne({ email });

    // if user doesn't exist in database then return error message.
    if (!user) {
        return res.status(400).json({
            message: "User with this email doesn't exist."
        })
    }

    // compare password of req.body and password of that user in database.
    const isValidPassword = await bcrypt.compare(password, user.password);

    // if password doesn't match then send error message.
    if (!isValidPassword) {
        return res.status(400).json({
            message: "Password is Incorrect!"
        });
    }

    // make jwt token for the user.
    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token , cookieOptions);

    return res.status(200).json({
        message: "User Logged In successfully!",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name logoutUserController
 * @description clear token from the cookie and add that token into token blacklist.
 * @access public 
 */
async function logoutUserController(req, res) {

    const token = req.cookies.token; // fetch token from cookie.

    if (token) {   // if token exist then add that token into blacklist.
        await tokenBlacklistModel.create({ token });
    }

    res.clearCookie("token", {   // remove token from cookie.
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });  

    res.status(200).json({   // send successful message as a response.
        message: "User logout successfully"
    });
}

/**
 * @name getmeUserController
 * @description get the current logged in user details.
 * @access private
 */
async function getmeUserController(req, res) {

    try {
        // Check whether the user ID is available in the JWT payload
        if (!req.user?.id) {
            return res.status(401).json({
                message: "Invalid authentication token."
            });
        }

        const user = await userModel.findById(req.user.id);   // now find user in user datatbase from token id passed by middleware.

        // Check whether the user exists
        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        // send response
        res.status(200).json({
            message: "User Details Fetched Successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (err) {
        console.error("Get Me Controller Error:", err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }

}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getmeUserController, 
}