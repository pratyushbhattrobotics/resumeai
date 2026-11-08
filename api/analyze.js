require("dotenv").config({
  path: ".env.local"
});

const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const {
      targetRole,
      jobDescription,
      resumeText
    } = req.body || {};

    if (!targetRole || !jobDescription || !resumeText) {
      return res.status(400).json({
        error: "Resume, target role, and job description are required"
      });
    }

    const response = await client.responses.create({
      model: "gpt-5-mini",
      input: [
        {
          role: "system",
          content: `
You are ResumeAI, an expert resume and hiring analyst.

Analyze the candidate's resume against the target job description.

Return ONLY valid JSON in exactly this format:

{
  "matchScore": 85,
  "strongMatches": [
    "Example strength",
    "Example strength",
    "Example strength"
  ],
  "skillGaps": [
    "Example gap",
    "Example gap",
    "Example gap"
  ],
  "recommendations": [
    "Example recommendation",
    "Example recommendation",
    "Example recommendation",
    "Example recommendation",
    "Example recommendation"
  ]
}

Rules:
- matchScore must be an integer from 0 to 100
- strongMatches must contain 3 to 5 items
- skillGaps must contain 2 to 5 items
- recommendations must contain exactly 5 actionable items
- Base everything on the actual resume and job description
- Do not invent experience
- Keep each item concise and specific
`
        },
        {
          role: "user",
          content: `
Target role:
${targetRole}

Job description:
${jobDescription}

Candidate resume:
${resumeText}
`
        }
      ]
    });

    const rawText = response.output_text.trim();

    let analysis;

    try {
      analysis = JSON.parse(rawText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      console.error("Raw AI response:", rawText);

      return res.status(500).json({
        error: "AI returned an invalid analysis format"
      });
    }

    return res.status(200).json({
      message: "AI analysis completed",
      analysis
    });

  } catch (error) {
    console.error("OpenAI error:", error);

    return res.status(500).json({
      error: "AI analysis failed"
    });
  }
};