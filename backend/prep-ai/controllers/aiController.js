const { GoogleGenAI } = require("@google/genai");
const {
  questionAnswerPrompt,
  conceptExplainPrompt,
} = require("../utils/prompts");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
// gemini-2.0-flash-lite has been retired by Google; override with GEMINI_MODEL if needed.
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const parseGeminiJson = (rawText) => {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty AI response");
  }

  const trimmedText = rawText.trim();

  const candidates = [
    trimmedText,
    trimmedText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim(),
  ];

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch (error) {
      // Try the next candidate.
    }
  }

  const arrayMatch = trimmedText.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    return JSON.parse(arrayMatch[0]);
  }

  const objectMatch = trimmedText.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    return JSON.parse(objectMatch[0]);
  }

  throw new Error("Unable to parse AI JSON response");
};

/**
 * @desc Generate interview questions and answers using Gemini
 * @route POST /api/v1/ai/generate-questions
 * @access Private
 */
const generateInterviewQuestions = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, numberOfQuestions } = req.body;

    // Input validation
    if (!role || !experience || !topicsToFocus || !numberOfQuestions) {
      return res.status(400).json({
        success: false,
        message: "Missing required required",
      });
    }

    // Compose prompt using the prompt utility
    const prompt = questionAnswerPrompt(
      role,
      experience,
      topicsToFocus,
      numberOfQuestions
    );

    // Call Gemini API
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const data = parseGeminiJson(response.text);

    if (!Array.isArray(data)) {
      return res.status(500).json({
        success: false,
        message: "AI response must be an array of questions",
      });
    }

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate questions",
      error: error.message,
    });
  }
};

/**
 * @desc Generate a concept explanation for a question using AI
 * @route POST /api/v1/ai/generate-explanation
 * @access Private
 */
const generateConceptExplanation = async (req, res) => {
  try {
    const { question } = req.body;

    // Input validation
    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    // prompt using the prompt utility
    const prompt = conceptExplainPrompt(question);

    // Call Gemini API
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const data = parseGeminiJson(response.text);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate explanation",
      error: error.message,
    });
  }
};

module.exports = {
  generateInterviewQuestions,
  generateConceptExplanation,
};
