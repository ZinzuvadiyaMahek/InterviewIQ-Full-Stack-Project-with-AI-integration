// app.js is built only for creating server instance and writing basic route middlewear.

const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

app.use(express.json()); // middlewear which is used to parse json data comming from frontend(react).
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
}));

// require all the routes here
const authRouter = require("./routes/auth.routes");
const interviewRouter = require("./routes/interview.routes");

// using all the routes here
app.use("/api/auth" , authRouter);
app.use("/api/interview" , interviewRouter);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "InterviewIQ API is running successfully!"
    });
});

module.exports = app;