import { generateInterviewReport , getInterviewReportById , getAllInterviewReports , generateResumePdf} from "../services/interview.api";
import { InterviewContext } from "../styles/interview.context"
import {useContext , useCallback} from "react";
import {useState} from "react";

export const useInterview = () => {

    const context = useContext(InterviewContext);

    if(!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {loading , setLoading , report , setReport , reports , setReports , pdfLoading, setPdfLoading, pdfError, setPdfError, pdfSuccess, setPdfSuccess} = context;

    const [error, setError] = useState("");


const generateReport = async ({
    jobDescription,
    selfDescription,
    resumeFile
}) => {
    setLoading(true);
    setError("");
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

    try {
        const response = await getAllInterviewReports();

        setReports(response.interviewReports || []);

        return response.interviewReports;

    } catch (err) {
        console.error("Failed to fetch interview reports:", err);

        setReports([]);

        return [];

    } finally {
        setLoading(false);
    }
};

    const getResumePdfReport = async ({interviewId}) => {
        
        setPdfLoading(true);
        setPdfError("");
        setPdfSuccess("");
        
        try {
            const pdfBlob = await generateResumePdf({ interviewId });

            const url = window.URL.createObjectURL(pdfBlob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `InterviewIQ_Resume_${interviewId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            // Release the temporary object URL
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
            }, 1000);

            setPdfSuccess("Your resume PDF download has started.");

            return true;

        } catch (err) {
            console.error("Resume PDF Download Error:", err);

            let message =
                "Unable to generate your resume PDF. Please try again.";

            if (err.response?.data instanceof Blob) {
                try {
                    const errorData = JSON.parse(
                        await err.response.data.text()
                    );

                    message = errorData.message || message;

                } catch(e) {
                    console.error("Error parsing error response:", e);
                }
            }else {
                message = err.response?.data?.message || message;
            }
            
            setPdfError(message);

            return false;
            
        } finally {
            setPdfLoading(false);
        }
    };

    return {loading , report , reports , error ,  generateReport , getReportById , getReports , getResumePdfReport , pdfLoading, pdfError, pdfSuccess};
}