import { generateInterviewReport , getInterviewReportById , getAllInterviewReports , generateResumePdf} from "../services/interview.api";
import { InterviewContext } from "../styles/interview.context"
import {useContext , useCallback} from "react";

export const useInterview = () => {

    const context = useContext(InterviewContext);

    if(!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {loading , setLoading , report , setReport , reports , setReports} = context;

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
        console.error(
            "Generate Interview Report Error:",
            err.response?.data || err.message
        );

        setReport(null);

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
        setLoading(true);
        let response = null;

        try{
            response = await getAllInterviewReports();
            setReports(response.interviewReports);
            return response.interviewReports;
        }catch(err){
            console.log(err);
        }finally{
            setLoading(false);
        }
    }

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

    return {loading , report , reports , generateReport , getReportById , getReports , getResumePdfReport};
}