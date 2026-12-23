import { generateInterviewReport , getInterviewReportById , getAllInterviewReports , generateResumePdf} from "../services/interview.api";
import { InterviewContext } from "../styles/interview.context"
import {useContext , useCallback} from "react";

export const useInterview = () => {

    const context = useContext(InterviewContext);

    if(!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {loading , setLoading , report , setReport , reports , setReports , error , setError , success , setSuccess} = context;

    // const generateReport = async ({jobDescription , selfDescription , resumeFile}) => {
    //     setLoading(true);
    //     let response = null;

    //     try{
    //         response = await generateInterviewReport({jobDescription , selfDescription , resumeFile});
    //         setReport(response.interviewReport);
    //     }catch(err){
    //         console.log(err);
    //     }finally{
    //         setLoading(false);
    //     }

    //     return response.interviewReport;
    // }


const generateReport = async ({
    jobDescription,
    selfDescription,
    resumeFile
}) => {
    setLoading(true);
    setReport(null);

    try {
        const response = await generateInterviewReport({
            jobDescription,
            selfDescription,
            resumeFile
        });

        if (!response?.interviewReport) {
            throw new Error("Interview report not found in API response.");
        }

        setReport(response.interviewReport);

        return response.interviewReport;

    } catch (err) {
        console.error("Generate Interview Report Error:", err);

        const message =
            err.response?.data?.message ||
            "Failed to generate your interview report. Please try again.";

        setError(message);

        return null;

    } finally {
        setLoading(false);
    }
};


    // const getReportById = async ({interviewId}) => {
    //     setLoading(true);
    //     let response = null;

    //     try{
    //         response = await getInterviewReportById({interviewId});
    //         setReport(response.interviewReport);
    //     }catch(err){
    //         console.log(err);
    //     }finally{
    //         setLoading(false);
    //     }

    //     return response.interviewReport;
    // }

    const getReportById = useCallback(async ({ interviewId }) => {
        setLoading(true);
        let response = null;

        try {
            response = await getInterviewReportById({ interviewId });

            setReport(response.interviewReport);

            return response.interviewReport;
        } catch (err) {
            console.error("Failed to fetch interview report:", err);
            setReport(null);

            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const getReports = async () => {
        try {
        setLoading(true);
        setError("");
        setSuccess("");

        const pdfBlob = await generateResumePdf({ interviewId });

        // Create download URL
        const url = window.URL.createObjectURL(pdfBlob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `InterviewIQ_Resume_${interviewId}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(url);

        setSuccess("Your resume PDF has been downloaded successfully.");

        return true;

    } catch (err) {
        console.error("Resume PDF Download Error:", err);

        let message = "Unable to generate your resume PDF. Please try again.";

        if (err.response?.data instanceof Blob) {
            try {
                const errorData = JSON.parse(
                    await err.response.data.text()
                );

                message = errorData.message || message;

            } catch {
                // Keep default error message
            }
        } else {
            message = err.response?.data?.message || message;
        }

        setError(message);

        return false;

    } finally {
        setLoading(false);
    }
};

    const getResumePdfReport = async ({interviewId}) => {
        setLoading(true);
        let response = null;
        
        try{    
            response = await generateResumePdf({interviewId});
            const url = window.URL.createObjectURL(new Blob([response] , { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `resume_${interviewId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            // document.body.removeChild(link);
             window.URL.revokeObjectURL(url);
        }catch(err){
            console.log(err);
        }finally{
            setLoading(false);
        }
    }

    return {loading , report , reports , error ,  generateReport , getReportById , getReports , getResumePdfReport};
}