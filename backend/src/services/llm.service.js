'use strict';

const axios = require('axios');

const BASE_URL = 'https://generativelanguage.googleapis.com/v1';

function endpointFor(model) {
  return `${BASE_URL}/models/${model}:generateContent`;
}

async function listModels(apiKey) {
  const url = `${BASE_URL}/models?key=${encodeURIComponent(apiKey)}`;
  const resp = await axios.get(url);
  return Array.isArray(resp.data?.models) ? resp.data.models : [];
}

function safeJsonFromText(t) {
  if (!t || typeof t !== 'string') return {};
  try {
    // Try to extract a JSON object from the text
    const match = t.match(/\{[\s\S]*\}/);
    const candidate = match ? match[0] : t;
    return JSON.parse(candidate);
  } catch (e) {
    return {};
  }
}

async function generateLLMInsights({
  resumeText,
  jobDescription,
  role,
  matchedSkills,
  skillGaps,
  // backward compatibility if callers still pass linkedinText
  linkedinText,
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

  const jd = (jobDescription || linkedinText || '');

  const prompt = `You are an ATS and career coach. Analyze the provided resume and job description for the role: ${role}.

Return STRICT JSON with this exact schema:
{
  "suggestions": string[],
  "roleFeedback": {
    "summary": string,
    "strengths": string[],
    "improvements": string[]
  }
}

Guidelines:
- Focus on clarity, impact, relevance to ${role}.
- Be concise and actionable.
- Do NOT include backticks or markdown.
- Keep suggestions to 6-10 items maximum.

Given signals:
- Matched skills: ${matchedSkills.join(', ')}
- Skill gaps: ${skillGaps.join(', ')}

Resume:
<<<RESUME>>>
${(resumeText || '').slice(0, 20000)}
<<<END RESUME>>>

Job Description:
<<<JOB_DESCRIPTION>>>
${jd.slice(0, 15000)}
<<<END JOB_DESCRIPTION>>>`;

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.2 },
  };

  const baseModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const candidates = Array.from(new Set([
    baseModel,
    `${baseModel}-latest`,
    'gemini-1.5-flash',
    'gemini-1.5-flash-latest',
    'gemini-1.5-flash-8b',
    'gemini-1.5-pro',
    'gemini-1.5-pro-latest',
    'gemini-pro',
  ]));

  let data;
  let lastErr;
  for (const model of candidates) {
    try {
      const url = `${endpointFor(model)}?key=${encodeURIComponent(apiKey)}`;
      const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
      data = resp.data;
      break;
    } catch (err) {
      lastErr = err;
      const status = err?.response?.status;
      if (status === 404) {
        // try next candidate model
        continue;
      }
      // rethrow other errors
      throw err;
    }
  }
  if (!data) {
    try {
      const models = await listModels(apiKey);
      const genModels = models
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => (m.name || '').replace(/^models\//, ''));
      const preferred = [
        'gemini-1.5-flash-latest',
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-1.5-pro-latest',
        'gemini-1.5-pro',
        'gemini-pro',
      ];
      const dynamicCandidates = preferred.filter(p => genModels.includes(p)).concat(genModels.filter(n => !preferred.includes(n)));
      for (const model of dynamicCandidates) {
        try {
          const url = `${endpointFor(model)}?key=${encodeURIComponent(apiKey)}`;
          const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
          data = resp.data;
          break;
        } catch (err) {
          lastErr = err;
          const status = err?.response?.status;
          if (status === 404) {
            continue;
          }
          throw err;
        }
      }
      if (!data && lastErr) {
        const status = lastErr?.response?.status || 502;
        const msg = lastErr?.response?.data?.error?.message || lastErr?.message || 'Gemini API request failed';
        const names = genModels.slice(0, 6).join(', ');
        const e = new Error(`Gemini error (${status}): ${msg}${names ? ` | available models: ${names}` : ''}`);
        e.status = 502;
        throw e;
      }
    } catch (e) {
      throw e;
    }
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  const json = safeJsonFromText(text);

  const suggestions = Array.isArray(json?.suggestions) ? json.suggestions : [];
  const roleFeedback = json?.roleFeedback && typeof json.roleFeedback === 'object'
    ? {
        summary: json.roleFeedback.summary || '',
        strengths: Array.isArray(json.roleFeedback.strengths)
          ? json.roleFeedback.strengths
          : [],
        improvements: Array.isArray(json.roleFeedback.improvements)
          ? json.roleFeedback.improvements
          : [],
      }
    : { summary: '', strengths: [], improvements: [] };

  return { suggestions, roleFeedback };
}

module.exports = { generateLLMInsights };
