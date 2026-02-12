'use strict';

const pdfParse = require('pdf-parse');

async function extractTextFromPdfBuffer(buffer) {
  if (!buffer) return '';
  const data = await pdfParse(buffer);
  return (data && data.text) || '';
}

module.exports = { extractTextFromPdfBuffer };
