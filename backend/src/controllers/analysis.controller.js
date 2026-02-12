'use strict';

const Analysis = require('../models/Analysis');
const { extractTextFromPdfBuffer } = require('../services/pdf.service');
const { scoreResume } = require('../services/scoring.service');
const { generateLLMInsights } = require('../services/llm.service');

async function analyze(req, res, next) {
  try {
    console.log('Controller: analyze()', {
      hasFile: !!(req.file && req.file.buffer),
      mimetype: req.file?.mimetype,
      originalname: req.file?.originalname,
      role: req.body?.role,
      jobDescLen: (req.body?.jobDescription || req.body?.linkedinText || '').length,
    });
    const { role, jobDescription, linkedinText } = req.body;
    const jd = jobDescription || linkedinText || '';
    if (!role || !['frontend', 'backend', 'data', 'fullstack'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Use frontend | backend | data | fullstack' });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'PDF resume file is required as field "file"' });
    }

    const resumeText = await extractTextFromPdfBuffer(req.file.buffer);

    const scoring = scoreResume(resumeText, jd, role);

    const llm = await generateLLMInsights({
      resumeText,
      jobDescription: jd,
      role,
      matchedSkills: scoring.matchedSkills,
      skillGaps: scoring.skillGaps,
    });

    const payload = {
      role,
      atsScore: scoring.atsScore,
      matchedSkills: scoring.matchedSkills,
      skillGaps: scoring.skillGaps,
      suggestions: llm.suggestions,
      roleFeedback: llm.roleFeedback,
      extractedResumeText: resumeText.slice(0, 5000),
      jobDescription: jd.slice(0, 5000),
    };

    const doc = await Analysis.create(payload);

    res.status(200).json({ id: doc._id, ...payload, createdAt: doc.createdAt });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const doc = await Analysis.findById(id).lean();
    if (!doc) return res.status(404).json({ message: 'Analysis not found' });
    const { _id, createdAt, updatedAt, ...rest } = doc;
    res.json({ id: _id, createdAt, updatedAt, ...rest });
  } catch (err) {
    next(err);
  }
}

module.exports = { analyze, getById };
