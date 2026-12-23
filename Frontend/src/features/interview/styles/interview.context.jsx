// context API basically provides sharable context in which all states like loading , reports and report are saved and from that context, its all child elements can access without passing props to every child components. It also updates states like setLoading , setReports and setReport after response received from the backend. 
import {createContext , useState} from "react";

export const InterviewContext = createContext();

export const InterviewProvider = ({children}) => {
    const [loading , setLoading] = useState(false);    // first set loading to false because no operations running right now. If any operation starts then it sets to true and it remains true untill response received either success or failure from backend and after that it sets to false again.
    const [report , setReport] = useState(null);
    const [reports , setReports] = useState([]);

    const [pdfLoading, setPdfLoading] = useState(false);
    const [pdfError, setPdfError] = useState("");
    const [pdfSuccess, setPdfSuccess] = useState("");

    return (
        <InterviewContext.Provider value={{loading , setLoading , report , setReport , reports , setReports , pdfLoading, setPdfLoading , pdfError, setPdfError , pdfSuccess, setPdfSuccess}}>
            {children}
        </InterviewContext.Provider>
    )
}