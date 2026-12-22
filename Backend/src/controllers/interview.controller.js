const pdfParse = require("pdf-parse");
const {generateInterviewReport , generateResumePdf} = require("../services/ai.service");
const interviewReportModel = require("../models/interviewreport.model");

/**
 * @description Controller to generate interview report by their fetched informations like resume , target job-description , self-description and save into database.
 */
async function generateInterviewReportController(req , res) {

    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();
    const {selfDescription , jobDescription} = req.body;

    // call generateInterviewReport function from ai.services.js and give resume , jobDescription and selfDescription to that function and that function will provide AI interview report and store that report into interviewReportByAi.
    const interviewReportByAi = await generateInterviewReport({    
        resume : resumeContent.text ,
        selfDescription ,
        jobDescription
    })

    // save the report information inside mongodb using interviewReportModel schema.
    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resumeContent.text ,
        selfDescription ,
        jobDescription ,
        ...interviewReportByAi,
    })

    // send response to frontend using json format.
    res.status(201).json({
        message: "Interview Report Generated Successfully" ,
        interviewReport
    })
}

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

/**
 * @description Controller to generate resume pdf from user informations like resume , selfDescription , jobDescription.
 */
async function generateResumePdfController(req , res){
    const {interviewId} = req.params;
    
    const interviewReport = await interviewReportModel.findById(interviewId);

    if(!interviewReport){
        return res.status(404).json({
            message: "Interview report not found!",
        });
    }

    const {resume , jobDescription , selfDescription} = interviewReport;

    const pdfBuffer = await generateResumePdf({resume , jobDescription , selfDescription});

    res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=resume_${interviewId}.pdf`,
        'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
}

module.exports = {generateInterviewReportController , getInterviewReportById , getAllInterviewReportsController , generateResumePdfController};