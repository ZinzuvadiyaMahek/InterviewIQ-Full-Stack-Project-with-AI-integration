import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,          // it maeans server allows to take data from cookies.
})

/**
 * @description service to generate interview report based on user informations like resume , self-description , job-description.
 */
export const generateInterviewReport = async ({jobDescription , selfDescription , resumeFile}) => {
    const formData = new FormData();
    formData.append("jobDescription" , jobDescription);
    formData.append("selfDescription" , selfDescription);
    formData.append("resume" , resumeFile);

    const response = await api.post("/api/interview" , formData , {
        headers: {
            "Content-Type" : "multipart/form-data"
        }
    })

    return response.data;
}

/**
 * @description service to get interview report by interview id.
 */
export const getInterviewReportById = async ({interviewId}) => {
    const response = await api.get(`/api/interview/report/${interviewId}`);

    return response.data;
}

/**
 * @description service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async() => {
    const response = await api.get(`/api/interview`)

    return response.data;
}

export const generateResumePdf = async ({interviewId}) => {
    const response = await api.post(`/api/interview/resume/pdf/${interviewId}` , {
    },{
        responseType: "blob"
    });

    return response.data;
}