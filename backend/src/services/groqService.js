const groq = require('../config/groq');

const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

const handleGroqError = (err) => {
  const status = err?.status || err?.response?.status;
  const code = err?.error?.code || err?.code;
  if (status === 404 || code === 'model_not_found') {
    throw new Error(`Groq model unavailable: ${GROQ_MODEL}. Check GROQ_MODEL in .env`);
  }
  if (status === 401) throw new Error('Invalid Groq API key. Check GROQ_API_KEY in .env');
  if (status === 429) throw new Error('Groq rate limit reached. Please try again shortly.');
  if (status >= 500) throw new Error('Groq service temporarily unavailable.');
  throw err;
};

const callGroq = async (prompt, maxTokens = 2000, temperature = 0.5) => {
  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature,
      max_tokens: maxTokens,
    });
    return completion.choices[0]?.message?.content?.trim();
  } catch (err) {
    handleGroqError(err);
  }
};

const extractJSON = (content, type = 'object') => {
  const pattern = type === 'array' ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
  const match = content.match(pattern);
  if (!match) throw new Error('Failed to parse AI JSON response');

  let raw = match[0];

  // First attempt: direct parse
  try {
    return JSON.parse(raw);
  } catch (_) {}

  // Second attempt: fix common LLM JSON issues
  // 1. Replace smart/curly quotes with straight quotes
  raw = raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');

  // 2. Escape unescaped apostrophes inside JSON string values
  //    Strategy: replace " with a placeholder, fix apostrophes, restore
  raw = raw.replace(/"([^"]*)"/g, (_, inner) => {
    const fixed = inner.replace(/'/g, "\\'");
    return `"${fixed}"`;
  });

  // 3. Remove trailing commas before ] or }
  raw = raw.replace(/,\s*([\]\}])/g, '$1');

  // 4. Replace literal newlines inside strings with \n
  raw = raw.replace(/"([^"]*)"/g, (_, inner) => {
    const fixed = inner.replace(/\n/g, ' ').replace(/\r/g, '');
    return `"${fixed}"`;
  });

  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`JSON parse failed after repair: ${err.message}`);
  }
};

// ─── Interview ────────────────────────────────────────────────────────────────

const generateQuestions = async ({ company, role, skills, experienceLevel, difficulty, numQuestions, interviewType }) => {
  const skillsList = Array.isArray(skills) ? skills.join(', ') : skills;
  const companyStr = company ? `applying to ${company}` : '';
  const prompt = `Generate ${numQuestions} interview questions for a ${role} ${companyStr}.
Skills: ${skillsList}, Experience: ${experienceLevel}, Difficulty: ${difficulty}, Type: ${interviewType}
Return ONLY a JSON array:
[{"question_number":1,"question_text":"...","category":"...","expected_answer":"...","difficulty":"${difficulty}"}]
No markdown, just JSON array.`;
  const content = await callGroq(prompt, 4000, 0.7);
  return extractJSON(content, 'array');
};

const evaluateAnswer = async ({ questionText, userAnswer, expectedAnswer, category }) => {
  if (!userAnswer || userAnswer.trim().length < 5) {
    return { score: 0, strengths: [], weaknesses: ['No answer provided'], missing_concepts: [], improved_answer: expectedAnswer || '', summary: 'No answer provided.' };
  }
  const prompt = `Evaluate this interview answer. Return ONLY valid JSON.
Question: ${questionText}
Category: ${category}
Expected: ${expectedAnswer || 'Not specified'}
User Answer: ${userAnswer}
Return: {"score":<0-10>,"strengths":["..."],"weaknesses":["..."],"missing_concepts":["..."],"improved_answer":"...","summary":"..."}`;
  const content = await callGroq(prompt, 1500, 0.3);
  return extractJSON(content);
};

const parseResume = async (resumeText) => {
  const prompt = `Extract info from this resume. Return ONLY valid JSON.
${resumeText.substring(0, 3000)}
Return: {"name":"...","email":"...","phone":"...","location":"...","summary":"...","skills":["..."],"education":[{"degree":"...","institution":"...","year":"..."}],"experience":[{"title":"...","company":"...","duration":"...","description":"..."}],"certifications":["..."]}`;
  const content = await callGroq(prompt, 2000, 0.1);
  return extractJSON(content);
};

const generateRecommendations = async ({ role, scores, weakAreas }) => {
  const prompt = `Interview performance for ${role}. Avg: ${scores.average}/10. Weak: ${weakAreas.join(', ')}.
Return ONLY JSON: {"recommendations":["..."],"study_resources":["..."],"focus_areas":["..."]}`;
  const content = await callGroq(prompt, 1000, 0.5);
  try { return extractJSON(content); } catch { return { recommendations: [], study_resources: [], focus_areas: [] }; }
};

// ─── Aptitude ─────────────────────────────────────────────────────────────────

const generateAptitudeQuestions = async ({ sections, questionsPerSection = 5, difficulty = 'Mixed' }) => {
  const sectionList = sections.join(', ');
  const prompt = `Generate ${questionsPerSection} aptitude questions for EACH of these sections: ${sectionList}.
Difficulty: ${difficulty}
IMPORTANT: Return ONLY a valid JSON array. Do NOT use apostrophes or single quotes inside any string value. Use full words instead (e.g. use "does not" instead of "doesn't").
Array format:
[{
  "section": "Quantitative Aptitude",
  "question_number": 1,
  "question_text": "...",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "correct_option": 0,
  "explanation": "...",
  "difficulty": "Easy",
  "time_limit": 60
}]
No markdown, no explanation, just the JSON array.`;

  // Try twice — second attempt uses lower temperature for stricter output
  for (const temp of [0.4, 0.1]) {
    try {
      const content = await callGroq(prompt, 6000, temp);
      return extractJSON(content, 'array');
    } catch (err) {
      if (temp === 0.1) throw err;
    }
  }
};

// ─── MCQ ──────────────────────────────────────────────────────────────────────

const generateMCQQuestions = async ({ topic, difficulty, count = 10 }) => {
  const prompt = `Generate ${count} multiple-choice questions on "${topic}" at ${difficulty} difficulty.
IMPORTANT: Return ONLY a valid JSON array. Do NOT use apostrophes or single quotes inside string values. Use full words (e.g. "does not" instead of "doesn't").
Array format:
[{
  "question_text": "...",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "correct_option": 0,
  "explanation": "...",
  "difficulty": "${difficulty}",
  "topic": "${topic}"
}]
No markdown, just JSON array.`;

  for (const temp of [0.4, 0.1]) {
    try {
      const content = await callGroq(prompt, 4000, temp);
      return extractJSON(content, 'array');
    } catch (err) {
      if (temp === 0.1) throw err;
    }
  }
};

// ─── Coding Recommendations ───────────────────────────────────────────────────

const generateCodingRecommendations = async ({ level, weakTopics, targetCompany, language, solvedProblems = [] }) => {
  const prompt = `Recommend 8 coding problems for a ${level} developer.
Weak topics: ${weakTopics?.join(', ') || 'General'}
Target company: ${targetCompany || 'General'}
Preferred language: ${language || 'Any'}
Already solved: ${solvedProblems.slice(0, 10).join(', ') || 'None'}

Return ONLY a JSON array:
[{
  "title": "...",
  "topic": "Arrays|Strings|Trees|...",
  "difficulty": "Easy|Medium|Hard",
  "platform": "LeetCode|Codeforces|HackerRank|CodeChef",
  "problem_link": "https://...",
  "estimated_time": 30,
  "reason": "Why this problem is recommended"
}]
No markdown, just JSON array.`;
  const content = await callGroq(prompt, 3000, 0.7);
  try { return extractJSON(content, 'array'); } catch { return []; }
};

// ─── Daily Practice Plan ──────────────────────────────────────────────────────

const generateDailyPlan = async ({ level, weakTopics, targetCompany }) => {
  const plans = {
    Beginner:     { aptitude: 10, coding: 2, codingDiff: 'Easy',   mcq: 5,  mcqType: 'CS Fundamentals' },
    Intermediate: { aptitude: 15, coding: 3, codingDiff: 'Medium', mcq: 10, mcqType: 'Technical' },
    Advanced:     { aptitude: 20, coding: 4, codingDiff: 'Hard',   mcq: 15, mcqType: 'Advanced Technical' },
    Expert:       { aptitude: 20, coding: 5, codingDiff: 'Hard',   mcq: 20, mcqType: 'System Design' },
  };
  const plan = plans[level] || plans.Beginner;
  return {
    aptitude: { count: plan.aptitude, sections: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability'] },
    coding: { count: plan.coding, difficulty: plan.codingDiff, topics: weakTopics?.slice(0, 3) || ['Arrays', 'Strings'] },
    mcq: { count: plan.mcq, type: plan.mcqType, topics: ['Operating Systems', 'DBMS', 'Computer Networks'] },
    mockInterview: level === 'Expert',
    targetCompany,
  };
};

// ─── AI Learning Assistant ────────────────────────────────────────────────────

const aiAssistantChat = async ({ messages, userMessage, context }) => {
  const systemPrompt = `You are Cognexa AI, an expert interview preparation mentor. 
Context: ${context || 'General interview preparation'}
Rules:
- Explain incorrect answers clearly
- Give coding hints without full solutions
- Suggest learning resources
- Be concise and encouraging
- For coding problems, guide with approach, not code`;

  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-8),
    { role: 'user', content: userMessage },
  ];

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: chatMessages,
      temperature: 0.6,
      max_tokens: 1000,
    });
    return completion.choices[0]?.message?.content?.trim();
  } catch (err) {
    handleGroqError(err);
  }
};

// ─── Level Classification ─────────────────────────────────────────────────────

const classifyLevel = (overallScore) => {
  if (overallScore >= 85) return 'Expert';
  if (overallScore >= 65) return 'Advanced';
  if (overallScore >= 40) return 'Intermediate';
  return 'Beginner';
};

// ─── Readiness Score ──────────────────────────────────────────────────────────

const calculateReadiness = ({ aptitudeScore, codingScore, mcqScore, interviewScore, streak, consistency }) => {
  const weights = { aptitude: 0.2, coding: 0.25, mcq: 0.2, interview: 0.25, consistency: 0.1 };
  const consistencyScore = Math.min(100, (streak || 0) * 5 + (consistency || 0) * 2);
  return Math.round(
    (aptitudeScore || 0) * weights.aptitude +
    (codingScore || 0) * weights.coding +
    (mcqScore || 0) * weights.mcq +
    (interviewScore || 0) * weights.interview +
    consistencyScore * weights.consistency
  );
};

module.exports = {
  generateQuestions, evaluateAnswer, parseResume, generateRecommendations,
  generateAptitudeQuestions, generateMCQQuestions, generateCodingRecommendations,
  generateDailyPlan, aiAssistantChat, classifyLevel, calculateReadiness,
};
