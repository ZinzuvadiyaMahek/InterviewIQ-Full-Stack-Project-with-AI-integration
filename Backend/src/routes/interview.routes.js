const express = require("express");
const interviewRouter = express.Router();
const authMiddleware = require("../middlewares/auth.middleware.js");
const interviewController = require("../controllers/interview.controller.js");
const upload = require("../middlewares/file.middleware.js");

/**
 * @route POST /api/interview
 * @description This routes is basically used to fetch user information along with the authentication and generate report.
 * @access private
 */
interviewRouter.post("/" , authMiddleware.authUser , upload.single("resume") , interviewController.generateInterviewReportController); 

/**
 * @route GET /api/interview/report/:interviewId
 * @description This routes takes user_id from the request paramaters and find report from the database which contains this user id.
 * @access private
 */
interviewRouter.get("/report/:interviewId" , authMiddleware.authUser , interviewController.getInterviewReportById); 

/**
 * @route GET /api/interview/
 * @description Get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get("/" , authMiddleware.authUser , interviewController.getAllInterviewReportsController);

/**
 * @route POST /api/interview/resume/pdf/:interviewId
 * @description Generate resume pdf from user information.
 * @access private
 */
interviewRouter.post("/resume/pdf/:interviewId" , authMiddleware.authUser , interviewController.generateResumePdfController);

module.exports = interviewRouter;