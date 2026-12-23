// const { GoogleGenAI } = require("@google/genai");
// const {z} = require("zod");
// const {zodToJsonSchema} = require("zod-to-json-schema");

// const ai = new GoogleGenAI({
//     apiKey: process.env.GOOGLE_GENAI_API_KEY
// });

// const interviewReportSchema = z.object({
//     matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidates profile matches the job description."),
//     technicalQuestions: z.array(z.object({
//         question: z.string().describe("The technical question can be asked in interview"),
//         intention: z.string().describe("The intention of interviewer behind asking this question"),
//         answer: z.string().describe("How to answer this question, what points to cover , what approach to take etc.."),
//     })).describe("Technical questions that can be asked in the interview alongwith their intention and how to answer them"),
//     behaviouralQuestions: z.array(z.object({
//         question: z.string().describe("The behavioural question can be asked in interview"),
//         intention: z.string().describe("The intention of interviewer behind asking this question"),
//         answer: z.string().describe("How to answer this question, what points to cover , what approach to take etc.."),
//     })).describe("behavioural questions that can be asked in the interview alongwith their intention and how to answer them"),
//     skillGaps: z.array(z.object({
//         skill: z.string().describe("The skill which the candidate is lacking"),
//         severity: z.enum(["low" , "medium" , "high"]).describe("The severity of the skill gap based on how important the skill is for the target job role. High indicates a critical skill requirement, medium indicates a moderately important skill, and low indicates a minor skill gap."),
//     })).describe("List of skill gaps in the candidate's profile along with their severity"),
//     preparationPlan: z.array(z.object({
//         day: z.number().describe("The day number in the preparation plan, starting from 1."),
//         focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures , system design or mock interviews "),
//         tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g.- read a specific book of specific topic , building small projects, revising interview questions, taking assessments, or participating in mock interviews.")
//     })).describe("A day wise preparation plan for the candidate to follow in order to prepare for the interview effectively."),
// })

// async function generateInterviewReport({resume , selfDescription , jobDescription}){

//     try{
//         const prompt = `Generate an interview report for a candidate with the following details and Follow the provided JSON schema exactly.:
//                     Resume: ${resume},
//                     Self Description: ${selfDescription}
//                     Job Description: ${jobDescription}
                    
//                     Generate a personalized interview preparation report.

// FOLLOW THESE INSTRUCTIONS:

// 1. Calculate a realistic matchScore between 0 and 100.
// 2. Generate 5 relevant technical interview questions.
// 3. Generate 5 relevant behavioural interview questions.
// 4. For every question:
//    - question: Write the interview question.
//    - intention: Explain what the interviewer wants to evaluate.
//    - answer: Provide a clear, practical sample answer or answer approach (for example:- Question-1 then its intention then its answer and then Question-2 like this...).
// 5. Identify skill gaps based on the difference between the resume and job requirements.
// 6. Assign each skill gap a severity: low, medium, or high.
// 7. Create a practical 7-day preparation plan.
// 8. Make the report specific to this candidate and this job.
// 9. Do not invent candidate experience, projects, or skills.
// 10. Return only data matching the provided JSON schema.`

//     const response = await ai.models.generateContent({
//         model: "gemini-3.5-flash-lite" ,
//         contents: prompt,
//         config: {
//             responseMimeType :"application/json",
//             responseSchema: zodToJsonSchema(interviewReportSchema)
//         }
//     })

//     console.log(JSON.parse(response.text));

//     return JSON.parse(response.text);

//     }catch(err){
//         console.error("Error generating interview report:", err);

//         throw err;
//     }
    
// }

// module.exports = generateInterviewReport

















const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
require("dotenv").config();
const puppeteer = require("puppeteer");
const { zodToJsonSchema } = require("zod-to-json-schema");

// Initialize Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});


// 1. Gemini JSON Schema
const geminiJsonSchema = {
    type: "object",
    properties: {
        matchScore: {
            type: "number",
            description: "Candidate match score between 0 and 100"
        },

        technicalQuestions: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    question: { type: "string" },
                    intention: { type: "string" },
                    answer: { type: "string" }
                },
                required: ["question", "intention", "answer"]
            }
        },

        behaviouralQuestions: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    question: { type: "string" },
                    intention: { type: "string" },
                    answer: { type: "string" }
                },
                required: ["question", "intention", "answer"]
            }
        },

        skillGaps: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    skill: { type: "string" },
                    severity: {
                        type: "string",
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },

        preparationPlan: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    day: { type: "integer" },
                    focus: { type: "string" },
                    tasks: {
                        type: "array",
                        items: { type: "string" }
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        },

        title:{
            type: "string",
        }
    },

    required: [
        "matchScore",
        "technicalQuestions",
        "behaviouralQuestions",
        "skillGaps",
        "preparationPlan",
        "title"
    ]
};

// 2. Zod Schema for Validation
const interviewReportSchema = z.object({
    matchScore: z.number().min(0).max(100),

    technicalQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        }).strict()
    ),

    behaviouralQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        }).strict()
    ),

    skillGaps: z.array(
        z.object({
            skill: z.string(),
            severity: z.enum(["low", "medium", "high"])
        }).strict()
    ),

    preparationPlan: z.array(
        z.object({
            day: z.number().int().min(1),
            focus: z.string(),
            tasks: z.array(z.string().min(1))
        }).strict()
    ),

    title: z.string(),
}).strict();

// 3. Generate Interview Report
async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}) {
    try {

        // Validate input
        if (!resume || !selfDescription || !jobDescription) {
            throw new Error(
                "Resume, self description and job description are required."
            );
        }

        if (!process.env.GOOGLE_GENAI_API_KEY) {
            throw new Error("Gemini API key is missing.");
        }

        const prompt = `
You are an expert technical interviewer and career advisor.

Analyze the candidate using the information below.

RESUME:
${resume}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}

Generate a personalized interview preparation report.

FOLLOW THESE INSTRUCTIONS:

1. Calculate a realistic matchScore between 0 and 100.
2. Generate 5 relevant technical interview questions.
3. Generate 3 relevant behavioural interview questions.
4. For every question:
   - question: Write the interview question.
   - intention: Explain what the interviewer wants to evaluate.
   - answer: Provide a clear, practical sample answer or answer approach.
5. Identify skill gaps based on the difference between the resume and job requirements.
6. Assign each skill gap a severity: low, medium, or high.
7. Create a practical 7-day preparation plan.
8. Make the report specific to this candidate and this job.
9. Do not invent candidate experience, projects, or skills.
10. Return only data matching the provided JSON schema.
`;

        // Call Gemini API
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,

            config: {
                responseMimeType: "application/json",
                responseJsonSchema: geminiJsonSchema,
                maxOutputTokens: 6000
            }
        });

        // Check Gemini response
        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        // Parse JSON
        let parsedResponse;

        try {
            parsedResponse = JSON.parse(response.text);
        } catch (parseError) {
            console.error("JSON parsing error:", parseError);
            throw new Error("Gemini returned invalid JSON.");
        }

        // Validate using Zod
        const result = interviewReportSchema.safeParse(parsedResponse);

        if (!result.success) {
            console.error(
                "Zod validation errors:",
                result.error.issues
            );

            throw new Error("Generated report does not match the required structure.");
        }

        console.log("parsed Gemini response:", parsedResponse);


        // Return validated report
        return result.data;

    } catch (error) {
        console.error("Interview report generation failed:", error);
        throw error;
    }
}

// 4. Now next step to develop feature of generating resume pdf from the html content given by Gemini AI and then store that pdf into database and then send that pdf to frontend for download purpose.

// async function generatePdfFromHtml(htmlContent) {
//     const browser = await puppeteer.launch();
//     const page = await browser.newPage();
//     await page.setContent(htmlContent , { waitUntil: "networkidle0" });
//     const pdfBuffer = await page.pdf({ format: "A4" , margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" } });
//     await browser.close();
//     return pdfBuffer;
// }

async function generatePdfFromHtml(htmlContent) {
    let browser;

    try {
        browser = await puppeteer.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage"
            ]
        });

        const page = await browser.newPage();

        await page.setContent(htmlContent, {
            waitUntil: "load",
            timeout: 30000
        });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "15mm",
                bottom: "15mm",
                left: "15mm",
                right: "15mm"
            }
        });

        return Buffer.from(pdfBuffer);

    } catch (error) {
        console.error("Puppeteer PDF Generation Error:", error);
        throw error;

    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    // const resumePdfSchema = z.object({
    //     html: z.string().describe("The HTML content of the resume to be converted into PDF format."),
    // })

    try {
        if (!process.env.GOOGLE_GENAI_API_KEY) {
            throw new Error("Gemini API key is missing.");
        }

        const prompt = `Generate a resume in HTML format based on the following information:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}

The response should be a JSON with a single key "html" containing the HTML content of the resume. The HTML should be well-structured and suitable for conversion into a PDF format. Do not include any additional text or explanations outside of the JSON structure.

You are an expert professional resume writer, ATS optimization specialist, and resume layout designer.

Your task is to create a highly professional, ATS-friendly resume tailored specifically to the provided Job Description (JD), using the candidate's existing resume and additional information.

### 1. CONTENT ANALYSIS AND JOB MATCHING

Before generating the resume:

- Carefully analyze the complete Job Description.
- Identify the required technical skills, tools, technologies, responsibilities, qualifications, and relevant keywords.
- Analyze the candidate's existing resume and additional information.
- Identify the candidate's relevant experience, internships, projects, technical skills, achievements, and education.
- Prioritize information based on its relevance to the target job.

### 2. CONTENT REQUIREMENTS

- Create a resume specifically targeted to the provided job description, not a generic resume.
- Include all relevant work experience, internships, freelance work, and projects available in the source information.
- Never omit relevant experience simply because it does not exactly match the job description.
- Rewrite experience and project descriptions professionally, emphasizing relevant responsibilities, technical contributions, and outcomes.
- Highlight the most relevant skills and technologies required by the JD.
- Naturally incorporate relevant ATS keywords without keyword stuffing.
- Use strong action verbs and concise, achievement-oriented bullet points.
- Prioritize relevant experience, projects, and skills over unrelated information.
- Keep education, certifications, and achievements accurate and relevant.
- Do not invent experience, companies, job titles, dates, qualifications, achievements, skills, or numerical results.
- Do not assume that the candidate knows a technology merely because it appears in the JD.
- Preserve all factual information from the source material.
- Correct grammar, spelling, and inconsistent formatting.

### 3. RESUME STRUCTURE

Use appropriate sections in this order, depending on the candidate's profile:

1. Professional Header (Name, role , Phone, Email, Location, LinkedIn, GitHub, Portfolio)
2. Professional Summary
3. Technical Skills
4. Work Experience / Internships
5. Projects
6. Education
7. Certifications / Achievements (if relevant)

Do not create empty sections or include irrelevant information.

### 4. ATS OPTIMIZATION

- Use a clean, single-column layout.
- Use standard section headings that ATS software can recognize.
- Avoid tables, multiple columns, text boxes, icons, graphics, charts, images, and decorative elements.
- Keep contact information in the main document body, not in headers or footers.
- Use simple bullet points.
- Include relevant keywords naturally in the summary, skills, experience, and projects.
- Make all text selectable and readable.
- Ensure the resume remains compatible with standard PDF text extraction.

### 5. PROFESSIONAL DESIGN AND SPACING

Generate a visually polished, modern, minimal, and professional resume.

Use the following layout specifications:

- Page size: A4.
- Orientation: Portrait.
- Font family: Arial, Calibri, or another professional ATS-safe sans-serif font.
- Candidate name: 21–24 pt, bold.
- Section headings: 11–12 pt, bold.
- Body text: 9.5–10.5 pt.
- Contact information: 9–10 pt.
- Line height: Approximately 1.25–1.4.
- Maintain consistent spacing between sections, headings, paragraphs, and bullet points.
- Use appropriate whitespace without wasting valuable page space.
- Align headings, dates, descriptions, and bullet points consistently.
- Use subtle professional colors such as dark navy or charcoal for headings and black for body text.
- Use thin horizontal separators only where they improve readability.
- Prevent headings from being separated from their corresponding content.
- Avoid excessive blank spaces, overcrowding, overlapping text, and unnecessary page breaks.

Choose one or two pages based on the actual amount of relevant content. Never remove important information merely to force the resume onto one page.

### 6. HTML AND PDF REQUIREMENTS

Generate a complete, valid HTML5 document containing embedded CSS.

- Use semantic HTML elements such as h1, h2, p, ul, li, and section.
- Include CSS optimized for Puppeteer PDF generation.
- Use @page with A4 page size and appropriate margins.
- Use print-specific CSS to maintain consistent spacing and page layout.
- Use break-inside: avoid where appropriate to prevent splitting individual experience or project entries.
- Ensure the document does not have horizontal overflow or clipped content.
- Ensure the resume looks professional when rendered as a PDF.

### 7. FINAL QUALITY CHECK

Before producing the output, verify:

- Every relevant experience and project from the source has been considered.
- The resume is genuinely tailored to the target JD.
- Important required skills are highlighted only when supported by candidate information.
- No information has been fabricated.
- All sections have consistent formatting and spacing.
- Margins and page breaks are appropriate.
- The document is ATS-readable and visually professional.
- No content is cut off or unnecessarily repeated.

### OUTPUT INSTRUCTIONS

Return ONLY a valid JSON object matching this structure:

{
    "html": "<complete HTML5 document with embedded CSS>"
}

The html property must contain the complete HTML5 document.

Do not include Markdown code fences or explanations outside the JSON object.`

        // const response = await ai.models.generateContent({
        //     model: "gemini-3.5-flash-lite",
        //     contents: prompt,
        //     config: {
        //         responseMimeType: "application/json",
        //         responseJsonSchema: zodToJsonSchema(resumePdfSchema),
        //         maxOutputTokens: 1000
        //     }
        // });

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseJsonSchema: {
                    type: "object",
                    properties: {
                        html: {
                            type: "string"
                        }
                    },
                    required: ["html"]
                },
                maxOutputTokens: 10000
            }
        });

        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }


        const jsonContent = JSON.parse(response.text);

        if (
            !jsonContent.html ||
            typeof jsonContent.html !== "string"
        ) {
            throw new Error("Generated HTML is missing or invalid.");
        }

        const pdfBuffer = await generatePdfFromHtml(jsonContent.html);

        if (!Buffer.isBuffer(pdfBuffer)) {
            throw new Error("Invalid PDF buffer generated.");
        }

        return pdfBuffer;
    } catch (error) {
        console.error("Resume PDF Generation Failed:", error);
        throw error;
    }
}

// 5. Export Function
module.exports = {generateInterviewReport , generateResumePdf};
