import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth";
import { getAllInterviewReports } from "../services/interview.api";
import "../styles/GetAllInterview.scss";

function ArrowIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
        </svg>
    );
}

function CalendarIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="6" width="16" height="14" rx="2" />
            <path d="M8 4v4m8-4v4M4 10h16m-11 4h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01" />
        </svg>
    );
}

function DocumentIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
            <path d="M14 3.75v4h4M9 12h6M9 15.5h6" />
        </svg>
    );
}

function RoleIcon({ title }) {
    const role = title.toLowerCase();

    if (role.includes("react") || role.includes("frontend") || role.includes("front-end")) {
        return (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16" />
            </svg>
        );
    }

    if (role.includes("software") || role.includes("engineer")) {
        return (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="5" width="16" height="12" rx="2" />
                <path d="M8 21h8m-4-4v4" />
            </svg>
        );
    }

    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="8" width="16" height="12" rx="2" />
            <path d="M9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M4 13h16M10 13v2h4v-2" />
        </svg>
    );
}

function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

function getMatchBadge(score) {
    if (score === null || score === undefined || score === "") {
        return { label: "Pending Review", tone: "pending" };
    }

    const numericScore = Number(score);
    if (!Number.isFinite(numericScore)) {
        return { label: "Pending Review", tone: "pending" };
    }

    return {
        label: `${Math.round(numericScore)}% Match`,
        tone: numericScore >= 85 ? "high" : "match",
    };
}

function GetAllInterview() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { handleLogout } = useAuth();

    const loadReports = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getAllInterviewReports();
            setReports(Array.isArray(response.interviewReports) ? response.interviewReports : []);
        } catch (loadError) {
            console.error("Failed to load interview reports:", loadError);
            setError("We couldn't load your reports. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    return (
        <main className="all-interviews-page">
            <div className="all-interviews-content">
                <section className="all-interviews-hero">
                    <div className="hero-copy">
                        <Link className="back-home-link" to="/">
                            <ArrowIcon />
                            <span>Back to Home</span>
                        </Link>
                        &nbsp;&nbsp;
                        <button
                            className="back-home-link"
                            type="button"
                            onClick={async () => {
                                await handleLogout();
                                navigate("/login");
                            }}
                        >
                            Log out
                        </button>
                        <h1>My Interview <span>Reports</span></h1>
                        <p>View and manage all your generated interview plans.</p>
                    </div>

                    <div className="reports-art" aria-hidden="true">
                        <span className="art-sparkle">✦</span>
                        <span className="art-check art-check-left">⌄</span>
                        <span className="art-check art-check-right">⌄</span>
                        <span className="art-hill art-hill-back" />
                        <span className="art-hill art-hill-front" />
                        <div className="art-document">
                            <span className="art-avatar" />
                            <span className="art-line art-line-one" />
                            <span className="art-line art-line-two" />
                            <span className="art-line art-line-three" />
                            <span className="art-line art-line-four" />
                            <span className="art-line art-line-five" />
                        </div>
                        <span className="art-success">✓</span>
                    </div>
                </section>

                <section className="reports-total" aria-label="Total reports">
                    <span className="total-icon"><DocumentIcon /></span>
                    <div>
                        <span className="total-label">Total Reports</span>
                        <strong>{reports.length}</strong>
                    </div>
                    <span className="total-decoration" aria-hidden="true" />
                </section>

                {error ? (
                    <section className="report-state error-state" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={loadReports}>Try again</button>
                    </section>
                ) : loading ? (
                    <section className="report-state" role="status">
                        <span className="report-loader" />
                        <p>Loading your interview reports...</p>
                    </section>
                ) : reports.length > 0 ? (
                    <>
                        <section className="interview-report-list" aria-label="Interview reports">
                            {reports.map((report) => {
                                const title = report.title || "Interview Plan";
                                const badge = getMatchBadge(report.matchScore);
                                const description = typeof report.jobDescription === "string"
                                    ? report.jobDescription.replace(/\s+/g, " ").trim()
                                    : "Personalized interview plan with role-specific questions.";

                                return (
                                    <article className="interview-report-card" key={report._id}>
                                        <span className="report-role-icon">
                                            <RoleIcon title={title} />
                                        </span>
                                        <div className="report-card-details">
                                            <h2>{title}</h2>
                                            <p className="report-description">{description}</p>
                                            <p className="report-created">
                                                <CalendarIcon />
                                                <span>Created on: {formatDate(report.createdAt)}</span>
                                            </p>
                                        </div>
                                        <span className={`report-match-badge ${badge.tone}`}>
                                            <span aria-hidden="true">{badge.tone === "pending" ? "◷" : "✓"}</span>
                                            {badge.label}
                                        </span>
                                        <span className="report-divider" aria-hidden="true" />
                                        <button
                                            className="view-report-button"
                                            type="button"
                                            onClick={() => navigate(`/interview/${report._id}`)}
                                        >
                                            <span>View Report</span>
                                            <span aria-hidden="true">→</span>
                                        </button>
                                    </article>
                                );
                            })}
                        </section>
                        <p className="reports-count">
                            <span />
                            Showing {reports.length} of {reports.length} reports
                            <span />
                        </p>
                    </>
                ) : (
                    <section className="report-state empty-state">
                        <span className="empty-report-icon"><DocumentIcon /></span>
                        <h2>No interview reports yet</h2>
                        <p>Create an interview plan to see your reports here.</p>
                        <Link to="/">Create an Interview Plan <span aria-hidden="true">→</span></Link>
                    </section>
                )}
            </div>
        </main>
    );
}

export default GetAllInterview;