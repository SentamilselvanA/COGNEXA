const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const pool = require('../config/database');
const { parseResume } = require('../services/groqService');

const uploadResume = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  // Delete existing resume
  const existing = await pool.query('SELECT * FROM resumes WHERE user_id = $1', [req.user.id]);
  if (existing.rows.length > 0) {
    const oldPath = existing.rows[0].file_path;
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    await pool.query('DELETE FROM resumes WHERE user_id = $1', [req.user.id]);
  }

  // Parse PDF safely
  let extractedText = '';
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);
    extractedText = pdfData.text || '';
  } catch (pdfErr) {
    console.warn('PDF parse warning:', pdfErr.message);
    // Continue without extracted text — resume is still stored
  }

  // Use Groq to parse resume
  let parsedData = {};
  try {
    parsedData = await parseResume(extractedText);
  } catch (err) {
    console.error('Resume parsing error:', err.message);
  }

  const result = await pool.query(
    `INSERT INTO resumes (user_id, filename, original_name, file_path, extracted_text, parsed_data)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [req.user.id, req.file.filename, req.file.originalname, req.file.path, extractedText, JSON.stringify(parsedData)]
  );

  res.status(201).json(result.rows[0]);
};

const getResume = async (req, res) => {
  const result = await pool.query('SELECT * FROM resumes WHERE user_id = $1', [req.user.id]);
  if (result.rows.length === 0) return res.status(404).json({ message: 'No resume found' });
  res.json(result.rows[0]);
};

const deleteResume = async (req, res) => {
  const result = await pool.query('SELECT * FROM resumes WHERE user_id = $1', [req.user.id]);
  if (result.rows.length === 0) return res.status(404).json({ message: 'No resume found' });

  const resume = result.rows[0];
  if (fs.existsSync(resume.file_path)) fs.unlinkSync(resume.file_path);

  await pool.query('DELETE FROM resumes WHERE user_id = $1', [req.user.id]);
  res.json({ message: 'Resume deleted successfully' });
};

const downloadResume = async (req, res) => {
  const result = await pool.query('SELECT * FROM resumes WHERE user_id = $1', [req.user.id]);
  if (result.rows.length === 0) return res.status(404).json({ message: 'No resume found' });

  const resume = result.rows[0];
  res.download(resume.file_path, resume.original_name);
};

module.exports = { uploadResume, getResume, deleteResume, downloadResume };
