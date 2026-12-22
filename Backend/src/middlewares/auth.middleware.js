const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req , res , next){

    const token = req.cookies?.token;   // fetch token from cookies.

    if(!token){    // if there is no any token found in the cookies then user not logged in.
        return res.status(400).json({
            message: "Token not provided",
        })
    }

    // find token which came from the cookies is in blacklist or not
    const isTokenBlacklisted = await tokenBlacklistModel.findOne({
        token
    });

    // if token is found in the blacklist it means token is not valid.
    if(isTokenBlacklisted){
        return res.status(401).json({
            message: "Token is invalid",
        })
    }

    try{
        const decoded = jwt.verify(token , process.env.JWT_SECRET);   // verify jwt token in the cookies with jwt secret key.
        req.user = decoded;  // make one property called user and in that property , we insert this token if it is valid.
        next(); // pass control from this middleware to the next controller. 
    }catch(err){   // if decoded not return true then send error message and return.

        console.log("Authentication Error:- " , err.message);

        if (err.name === "JsonWebTokenError" ||
            err.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Invalid or expired token",
            });
        }
        
        return res.status(500).json({
            message: "Authentication failed",
        });
    }
}

module.exports = {authUser};