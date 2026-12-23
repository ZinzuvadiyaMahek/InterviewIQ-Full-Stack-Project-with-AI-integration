import { useState , useEffect} from "react";
import { Link } from "react-router";
import "../styles/Interview.scss";
import {useInterview} from "../hooks/useInterview";
import { useParams } from "react-router";
import { Download } from "lucide-react";

const sections = [
    { id: "technical", label: "Technical Questions", countKey: "technicalQuestions", icon: "code" },
    { id: "behavioural", label: "Behavioural Questions", countKey: "behaviouralQuestions", icon: "chat" },
    { id: "roadmap", label: "7-Day Roadmap", countKey: "preparationPlan", icon: "calendar" },
];

function Icon({ name }) {
    const paths = {
        arrow: <path d="M19 12H5m0 0 6 6m-6-6 6-6" />,
        code: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m9 10-2 2 2 2m6-4 2 2-2 2m-2-5-2 6" /></>,
        chat: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z" /><path d="M9 11.5h.01M12.5 11.5h.01M16 11.5h.01" /></>,
        calendar: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16m-11 4h.01M12 14h.01M15 14h.01M8 17h.01M12 17h.01" /></>,
        eye: <><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
        eyeOff: <><path d="m3 3 18 18M10.6 6.2A9.9 9.9 0 0 1 12 6c6.2 0 9.5 6 9.5 6a16 16 0 0 1-3.2 3.8M6.2 6.3C3.8 7.8 2.5 12 2.5 12s3.3 6 9.5 6c.8 0 1.6-.1 2.3-.3" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
        target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>,
        alert: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
        check: <path d="m5 12 4 4L19 6" />,
        spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    };

    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            {paths[name]}
        </svg>
    );
}

function QuestionCard({ item, index, answersVisible }) {
    return (
        <article className="interview-question">
            <div className="question-topline">
                <span className="question-index">Question {index + 1}</span>
            </div>
            <h3>{item.question}</h3>
            {item.intention && (
                <div className="question-note intention-note">
                    <p className="note-label"><Icon name="target" /> Intention</p>
                    <p className="note-copy">{item.intention}</p>
                </div>
            )}
            {item.answer && (
                <div className={`question-note answer-note${answersVisible ? "" : " answer-hidden"}`}>
                    <p className="note-label"><Icon name="check" /> Answer</p>
                    {answersVisible && <p className="note-copy">{item.answer}</p>}
                </div>
            )}
        </article>
    );
}

function QuestionsPanel({ title, eyebrow, questions, answersVisible }) {
    return (
        <section className="active-panel" aria-label={title}>
            <div className="active-panel-heading">
                <div>
                    <p className="panel-eyebrow">{eyebrow}</p>
                    <h1>{title}</h1>
                </div>
                <span className="active-count">{questions.length} Questions</span>
            </div>
            {questions.length ? (
                <div
                    className="question-list"
                    tabIndex={0}
                    aria-label={`${title} question list`}
                >
                    {questions.map((item, index) => (
                        <QuestionCard
                            key={item._id ?? `${title}-${index}`}
                            item={item}
                            index={index}
                            answersVisible={answersVisible}
                        />
                    ))}
                </div>
            ) : (
                <p className="panel-empty">No questions are available in this report yet.</p>
            )}
        </section>
    );
}

function RoadmapPanel({ preparationPlan }) {
    return (
        <section className="active-panel roadmap-panel" aria-label="Preparation roadmap">
            <div className="active-panel-heading">
                <div>
                    <p className="panel-eyebrow">03 / Your preparation plan</p>
                    <h1>7-Day Roadmap</h1>
                </div>
                <span className="active-count">{preparationPlan.length} Days</span>
            </div>
            {preparationPlan.length ? (
                <ol className="roadmap-list" tabIndex={0} aria-label="Preparation plan days">
                    {preparationPlan.map((day, index) => (
                        <li className="roadmap-day" key={day._id ?? `${day.day}-${index}`}>
                            <span className="roadmap-day-number">{String(day.day).padStart(2, "0")}</span>
                            <div className="roadmap-day-content">
                                <span className="roadmap-day-label">Day {day.day}</span>
                                <h2>{day.focus}</h2>
                                <ul>
                                    {day.tasks?.map((task, taskIndex) => (
                                        <li key={`${day.day}-task-${taskIndex}`}>{task}</li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="panel-empty">No preparation plan is available in this report yet.</p>
            )}
        </section>
    );
}

function Interview() {

    const { interviewId } = useParams();

    const { report, getReportById , loading , getResumePdfReport , success , error} = useInterview();

    const [activeSection, setActiveSection] = useState("technical");
    const [answersVisible, setAnswersVisible] = useState(true);

    useEffect(() => {
        if (interviewId) {
            getReportById({interviewId});
        }
    }, [interviewId, getReportById]);

    if (interviewId && loading) {
        return (
            <main className="interview-page-state" role="status">
                <span className="report-loader" />
                <p>Loading interview report...</p>
            </main>
        );
    }

    if (interviewId && !report && !loading) {
        return (
            <main className="interview-page-state">
                <h1>Report not found</h1>
                <p>This interview report may have been removed or is unavailable.</p>
                <Link to="/allreports">Back to all reports <span aria-hidden="true">→</span></Link>
            </main>
        );
    }

    const technicalQuestions = report?.technicalQuestions ?? [];
    const behaviouralQuestions = report?.behaviouralQuestions ?? [];
    const skillGaps = report?.skillGaps ?? [];
    const preparationPlan = report?.preparationPlan ?? [];
    const score = Number.isFinite(report?.matchScore)
        ? Math.min(100, Math.max(0, report.matchScore))
        : null;
    const selectedSection = sections.some(({ id }) => id === activeSection)
        ? activeSection
        : "technical";
    const selectedSectionInfo = sections.find(({ id }) => id === selectedSection);
    const activeQuestions = selectedSection === "behavioural" ? behaviouralQuestions : technicalQuestions;
    const showQuestionPanel = selectedSection !== "roadmap";

    return (
        <main className="interview-dashboard">
            <div className="interview-dashboard-grid">
                <aside className="interview-sidebar dashboard-card">
                    <div className="sidebar-overline">
                        <span>01 · Categories</span>
                        <span className="overline-dot" />
                    </div>
                    <div className="sidebar-title">
                        <p>Interview plan</p>
                        <h2>Role readiness</h2>
                        <span>Tailored interview preparation</span>
                    </div>

                    <nav className="section-nav" aria-label="Interview report sections">
                        {sections.map((section) => {
                            const count = report?.[section.countKey]?.length ?? 0;
                            const selected = selectedSection === section.id;

                            return (
                                <button
                                    className={`section-nav-item${selected ? " is-active" : ""}`}
                                    type="button"
                                    key={section.id}
                                    aria-current={selected ? "page" : undefined}
                                    onClick={() => setActiveSection(section.id)}
                                >
                                    <Icon name={section.icon} />
                                    <span>{section.label}</span>
                                    <span className="nav-count">
                                        {section.id === "roadmap" ? `${count} Days` : count}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    <button
                        className="answers-toggle"
                        type="button"
                        aria-pressed={!answersVisible}
                        onClick={() => setAnswersVisible((visible) => !visible)}
                    >
                        <Icon name={answersVisible ? "eyeOff" : "eye"} />
                        {answersVisible ? "Hide All Answers" : "Show All Answers"}
                    </button>
                    <Link className="back-to-home" to="/">
                        <Icon name="arrow" />
                        Back to workspace
                    </Link>
                </aside>

                <div className="interview-main dashboard-card">
                    <div className="main-overline">
                        <span className="live-dot" />
                        <span>02 · Active section</span>
                        <span className="focus-pill">Active focus</span>
                    </div>
                    {showQuestionPanel ? (
                        <QuestionsPanel
                            title={selectedSectionInfo.label}
                            eyebrow={selectedSection === "technical" ? "Role-specific assessment" : "Beyond the resume"}
                            questions={activeQuestions}
                            answersVisible={answersVisible}
                        />
                    ) : (
                        <RoadmapPanel preparationPlan={preparationPlan} />
                    )}
                </div>

                <aside className="interview-insights">
                    <section className="insights-card dashboard-card">
                        <div className="insights-overline">
                            <span>03 · Match &amp; gaps</span>
                            <span className="cyan-dot" />
                        </div>
                        <div className="match-summary">
                            <h2>Overall Match Score</h2>
                            <p>Candidate profile alignment</p>
                            <div className="match-score-row">
                                <div
                                    className="match-score-ring"
                                    role="meter"
                                    aria-label="Overall match score"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    aria-valuenow={score ?? 0}
                                    style={{ "--score": `${score ?? 0}%` }}
                                >
                                    <div className="match-score-inner">
                                        <strong>{score === null ? "--" : `${score}%`}</strong>
                                    </div>
                                </div>
                                <div className="match-score-caption">
                                    <strong>{score === null ? "Awaiting report" : score >= 80 ? "Strong match" : "Growth potential"}</strong>
                                    <span>{score === null ? "Score will appear here" : `${100 - score}% opportunity to grow`}</span>
                                </div>
                            </div>
                        </div>

                        <div className="skills-heading">
                            <h2>Skill Gaps</h2>
                            <span>{skillGaps.length} Gaps</span>
                        </div>
                        <p className="skills-intro">Skills to acquire or strengthen for this role.</p>
                        {skillGaps.length ? (
                            <ul className="gap-list" tabIndex={0} aria-label="Skill gaps">
                                {skillGaps.map((gap, index) => (
                                    <li className="gap-item" key={`${gap.skill}-${index}`}>
                                        <div>
                                            <strong>{gap.skill}</strong>
                                            <span>{gap.severity} priority</span>
                                        </div>
                                        <span className={`gap-severity severity-${gap.severity}`}>
                                            {gap.severity}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="insights-empty">No skill gaps listed.</p>
                        )}
                        {error && (
                            <p className="error-message" role="alert">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="success-message" role="status">
                                {success}
                            </p>
                        )}
                        <button onClick={() => { getResumePdfReport({ interviewId }) }} className="button primary-button download-resume" type="button" disabled={loading}>
                            <Download size={19} />
                            {loading ? "Generating PDF..." : "Download Resume PDF"}
                        </button>
                    </section>
                </aside>
            </div>
        </main>
    );
}

export default Interview;
