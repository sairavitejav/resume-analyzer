'use strict';

const mongoose = require('mongoose');

const RoleFeedbackSchema = new mongoose.Schema(
  {
    summary: { type: String, default: '' },
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
  },
  { _id: false }
);

const AnalysisSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['frontend', 'backend', 'data', 'fullstack'], required: true },
    atsScore: { type: Number, required: true },
    matchedSkills: { type: [String], default: [] },
    skillGaps: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    roleFeedback: { type: RoleFeedbackSchema, default: () => ({}) },
    extractedResumeText: { type: String, default: '' },
    jobDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Analysis', AnalysisSchema);
