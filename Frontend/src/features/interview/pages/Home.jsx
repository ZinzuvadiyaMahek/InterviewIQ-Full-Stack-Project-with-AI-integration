import "../styles/Home.scss";
import {useState , useRef , useEffect} from "react";
import React from "react";
import {useInterview} from "../hooks/useInterview";
import {useNavigate} from "react-router";
import { Sparkles } from "lucide-react";

// function DocumentIcon() {
//     return (
//         <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
//             <path d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
//             <path d="M14 3.75v4h4M9 12h6M9 15.5h6" />
//         </svg>
//     );
// }

function BriefcaseIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="8" width="16" height="12" rx="2" />
            <path d="M9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M4 13h16M10 13v2h4v-2" />
        </svg>
    );
}

function PersonIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <circle cx="10" cy="7" r="3" />
            <path d="M4.5 19v-1.5a5.5 5.5 0 0 1 8.2-4.8M16 14l1.5 1.5L21 12" />
            <path d="M14.5 19.5h5" />
        </svg>
    );
}

function UploadIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
            <path d="M14 3.75v4h4M12 17v-5m-2 2 2-2 2 2" />
        </svg>
    );
}

function UploadedIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12 2.5 2.5L16.5 9" />
        </svg>
    );
}

function InfoIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
        </svg>
    );
}

function ErrorIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
            <path d="M320 576C178.6 576 64 461.4 64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576zM320 384C302.3 384 288 398.3 288 416C288 433.7 302.3 448 320 448C337.7 448 352 433.7 352 416C352 398.3 337.7 384 320 384zM320 192C301.8 192 287.3 207.5 288.6 225.7L296 329.7C296.9 342.3 307.4 352 319.9 352C332.5 352 342.9 342.3 343.8 329.7L351.2 225.7C352.5 207.5 338.1 192 319.8 192z"/>
        </svg>
    )
}

function Home() {

    const {loading , generateReport , reports , getReports , error : generationError} = useInterview();
    const [jobDescription , setJobDescription] = useState("");
    const [selfDescription , setSelfDescription] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const resumeInputRef = useRef();
    const [error , setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        getReports();
    }, []);


    const handleGenerateReport = async () => {
        const resumeFile = resumeInputRef.current.files[0];
        if (!resumeFile) {
            setError("Please upload your resume.");
            return;
        }

        // 2. PDF format validation
        if (
            resumeFile.type !== "application/pdf" &&
            !resumeFile.name.toLowerCase().endsWith(".pdf")
        ) {
            setError("Please upload your resume in PDF format.");
            return;
        }

        // 3. Empty file validation
        if (resumeFile.size === 0) {
            setError("Your uploaded resume is empty.");
            return;
        }

        // 4. File size validation (3 MB)
        const maxSize = 3 * 1024 * 1024;

        if (resumeFile.size > maxSize) {
            setError("Resume file size must not exceed 3 MB.");
            return;
        }

        if (!jobDescription.trim()) {
            setError("Please enter the job description.");
            return;
        }

        if (!selfDescription.trim()) {
            setError("Please enter your self-description.");
            return;
        }

        setError("");
        const data = await generateReport({ jobDescription, selfDescription, resumeFile });
        if (!data?._id) {
            setResumeFile(null);
            if (resumeInputRef.current) {
                resumeInputRef.current.value = "";
            }
            return;
        }
        navigate(`/interview/${data._id}`);
    }

    if(loading){
    return (
        <main className="home-loading" role="status">
            <span className="report-loader" />
            <p>Interview report is generating...</p>
        </main>
    );
  }

     return (
        <main className="home">
            <div className="home-content">
                <header className="home-header">
                    <div className="home-hero-copy">
                        <h1>
                            Create Your Custom <span>Interview Plan</span>
                        </h1>
                        <p className="home-intro">
                            Provide the target role specification alongside your resume and personal
                            <br className="desktop-break" /> summary to generate a tailored interview report.
                        </p>
                    </div>
                    <button
                        onClick={() => navigate(`/allreports`)}
                        className="button primary-button view-reports"
                    >
                        <span className="reports-button-icon"><DocumentIcon /></span>
                        <span className="reports-button-label">All Reports</span>
                        <span className="reports-button-count">{reports.length}</span>
                        <span className="reports-button-arrow" aria-hidden="true">→</span>
                    </button>
                </header>

                <div className="section-rule" aria-hidden="true">
                    <span />
                </div>

                <section className="interview-input-group" aria-label="Interview plan details">
                    <div className="form-panel job-panel">
                        <div className="panel-heading job-heading">
                            <span className="heading-icon"><DocumentIcon /></span>
                            <div>
                                <h2>Job Description</h2>
                                <p>Role responsibilities, qualifications &amp; team context</p>
                            </div>
                            <span className="required-badge">Required</span>
                        </div>
                        <label className="visually-hidden" htmlFor="jobDescription">Job description</label>
                        <textarea
                            onChange={(e) => setJobDescription(e.target.value)}
                            className="job-description"
                            name="jobDescription"
                            id="jobDescription"
                            placeholder="Enter job description here"
                        />
                        <div className="field-footer">
                            <span>Paste complete posting for highest accuracy</span>
                            <span className="character-count">{jobDescription.length} characters</span>
                        </div>
                    </div>

                    <div className="form-panel details-panel">
                        <section className="input-group resume-group" aria-labelledby="resume-heading">
                            <div className="panel-heading">
                                <span className="heading-icon"><BriefcaseIcon /></span>
                                <h2 id="resume-heading">Resume</h2>
                            </div>
                            <p className="resume-notice">
                                <InfoIcon />
                                <span>Use Resume and self description together for best results</span>
                            </p>
                            <label className={`file-label${resumeFile ? " is-uploaded" : ""}`} htmlFor="resume">
                                <span className="upload-icon">
                                    {resumeFile ? <UploadedIcon /> : <UploadIcon />}
                                </span>
                                <span className="upload-title" aria-live="polite">
                                    {resumeFile ? "Resume uploaded" : "Upload Resume"}
                                </span>
                                <span className="upload-hint">
                                    {resumeFile ? resumeFile.name : "Click to browse &bull; PDF format (.pdf)"}
                                </span>
                            </label>
                            <input
                                ref = {resumeInputRef}
                                className="visually-hidden"
                                type="file"
                                id="resume"
                                name="resume"
                                accept=".pdf,application/pdf"
                                onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
                            />
                        </section>

                        <section className="input-group description-group" aria-labelledby="self-description-heading">
                            <div className="panel-heading">
                                <span className="heading-icon"><PersonIcon /></span>
                                <h2 id="self-description-heading">Self Description</h2>
                            </div>
                            <label className="visually-hidden" htmlFor="selfDescription">Self description</label>
                            <textarea
                                onChange={(e) => setSelfDescription(e.target.value)}
                                className="self-description"
                                name="selfDescription"
                                id="selfDescription"
                                placeholder="Enter your self Description here"
                            />
                        </section>

                         <div className="details-divider" aria-hidden="true" />
                         {(error || generationError) && (
                             <p className="error-message" role="alert">
                                 <ErrorIcon />
                                 {error || generationError}
                             </p>
                         )}
                         <button onClick={handleGenerateReport} className="button primary-button generate-report" type="button" disabled={loading}>
                            <Sparkles size={19} />
                            <span>Generate Interview Report</span>
                            <span className="button-arrow" aria-hidden="true">→</span>
                        </button>
                    </div>
                </section>
            </div>

        </main>
    );
}

export default Home;
