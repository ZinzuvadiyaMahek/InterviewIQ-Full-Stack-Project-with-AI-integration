const pdfParse = require("pdf-parse");
const {generateInterviewReport , generateResumePdf} = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

/**
 * @description Controller to generate interview report by their fetched informations like resume , target job-description , self-description and save into database.
 */
// async function generateInterviewReportController(req , res) {

//     const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();
//     const {selfDescription , jobDescription} = req.body;

//     // call generateInterviewReport function from ai.services.js and give resume , jobDescription and selfDescription to that function and that function will provide AI interview report and store that report into interviewReportByAi.
//     const interviewReportByAi = await generateInterviewReport({    
//         resume : resumeContent.text ,
//         selfDescription ,
//         jobDescription
//     })

//     // save the report information inside mongodb using interviewReportModel schema.
//     const interviewReport = await interviewReportModel.create({
//         user: req.user.id,
//         resume: resumeContent.text ,
//         selfDescription ,
//         jobDescription ,
//         ...interviewReportByAi,
//     })

//     // send response to frontend using json format.
//     res.status(201).json({
//         message: "Interview Report Generated Successfully" ,
//         interviewReport
//     })
// }

/**
 * @description Controller to find interview report from database of interview id which is came from request parameter. 
 */
async function getInterviewReportById(req , res) {
    const {interviewId} = req.params;

    const interviewReport = await interviewReportModel.findOne({_id : interviewId , user: req.user.id});

    if(!interviewReport){
        return res.status(404).json({
            message: "Interview report not found!",
        });
    }

    res.status(200).json({
        message: "Interview report fetched successfully",
        interviewReport
    });
}

/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req , res){
    const interviewReports = await interviewReportModel.find({user: req.user.id}).sort({createdAt : -1}).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behaviouralQuestions -skillGaps -preparationPlan");

    res.status(200).json({
        message: "All interview reports generate successfully",
        interviewReports,
    });
}

async function generateInterviewReportController(req, res) {
    try {
        // 1. Validate uploaded resume
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Resume file is required."
            });
        }

        // 2. Validate text fields
        const { selfDescription, jobDescription } = req.body;

        if (!jobDescription || !selfDescription) {
            return res.status(400).json({
                success: false,
                message: "Job description and self description are required."
            });
        }

        // 3. Extract text from uploaded PDF
        const parser = new pdfParse.PDFParse(
            Uint8Array.from(req.file.buffer)
        );

        const resumeContent = await parser.getText();

        const resumeText = resumeContent.text;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                success: false,
                message: "Unable to extract text from the uploaded PDF."
            });
        }

        // 4. Generate AI interview report
        const interviewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        });

        if (!interviewReportByAi) {
            throw new Error("AI report generation returned empty response.");
        }

        // 5. Save report in MongoDB
        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...interviewReportByAi
        });

        // 6. Send successful response
        return res.status(201).json({
            success: true,
            message: "Interview Report Generated Successfully",
            interviewReport
        });

    } catch (err) {
        console.error("Generate Interview Report Error:", err);

        const status = err.status || err.statusCode;

        // Gemini high demand / rate limit
        if (status === 503 || status === 429) {
            return res.status(status).json({
                success: false,
                code: "AI_SERVICE_UNAVAILABLE",
                message: "Our AI service is currently experiencing high demand. Please try again in a few minutes."
            });
        }

        // Other server errors
        return res.status(500).json({
            success: false,
            code: "REPORT_GENERATION_FAILED",
            message: "Failed to generate your interview report. Please try again."
        });
    }
}


/**
 * @description Controller to generate resume pdf from user informations like resume , selfDescription , jobDescription.
 */

async function generateResumePdfController(req, res) {
    try {
        const { interviewId } = req.params;

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                code: "REPORT_NOT_FOUND",
                message: "Interview report not found!"
            });
        }

        const { resume, jobDescription, selfDescription } = interviewReport;

        const pdfBuffer = await generateResumePdf({
            resume,
            jobDescription,
            selfDescription
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${interviewId}.pdf`,
            "Content-Length": pdfBuffer.length
        });

        return res.status(200).send(pdfBuffer);

    } catch (err) {
        console.error("Generate Resume PDF Error:", err);

        const status = err.status || err.statusCode;

        // Gemini high demand or rate limit
        if (status === 503 || status === 429) {
            return res.status(status).json({
                success: false,
                code: "AI_SERVICE_UNAVAILABLE",
                message: "Our AI service is currently experiencing high demand. Please try again in a few minutes."
            });
        }

        // Other errors
        return res.status(500).json({
            success: false,
            code: "PDF_GENERATION_FAILED",
            message: "Unable to generate your resume PDF. Please try again."
        });
    }
}

module.exports = {generateInterviewReportController , getInterviewReportById , getAllInterviewReportsController , generateResumePdfController};