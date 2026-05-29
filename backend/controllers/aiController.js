const axios = require("axios");

// Reusable function to call Google Gemini API (Free Tier available)
async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in backend .env file");
  }

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 1200,
      }
    },
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
}

exports.generateCoverLetter = async (req, res) => {
  try {
    const { jobTitle, jobDescription, applicantName, companyName, tone } = req.body;

    const prompt = `Write a ${tone || "professional"} cover letter for ${applicantName || "the applicant"} applying for the position of "${jobTitle || "the role"}" at ${companyName || "the company"}.

The job requires: ${jobDescription?.slice(0, 300) || "strong technical skills"}.

Write a compelling, genuine cover letter (3 paragraphs, ~250 words) that:
1. Opens with enthusiasm and mentions the specific role
2. Highlights relevant skills and experience  
3. Closes with a clear call to action

Do not use placeholders like [Your Name]. Write it as ready-to-send.`;

    const data = await callGemini(prompt);
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate.";
    
    res.json({ text });
  } catch (error) {
    console.error("AI Error:", error.response?.data || error.message);
    res.status(500).json({ 
      message: error.response?.data?.error?.message || error.message || "Error generating cover letter." 
    });
  }
};

exports.generateInterviewPrep = async (req, res) => {
  try {
    const { jobTitle, jobDescription } = req.body;

    const prompt = `Generate 8 targeted interview questions for a candidate applying for "${jobTitle || "the role"}".

Job description: ${jobDescription?.slice(0, 400) || "technical role"}

Provide:
- 3 technical questions specific to the role
- 2 behavioral questions (STAR method)
- 2 situational questions
- 1 question about motivation/fit

For each question, add a short tip on how to answer it well.

Format clearly with numbered questions and tips.`;

    const data = await callGemini(prompt);
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate.";
    
    res.json({ text });
  } catch (error) {
    console.error("AI Error:", error.response?.data || error.message);
    res.status(500).json({ 
      message: error.response?.data?.error?.message || error.message || "Error generating interview questions." 
    });
  }
};
