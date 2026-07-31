const { generateAtsResume,optimizeUploadedResume } = require("../services/ai.service");
const ResumeModel = require("../models/resume.model");
const mongoose = require("mongoose");
const pdfParse = require("pdf-parse");
require ("../services/ai.service");
const { generateLatexFromData } = require("../utils/latex.util");

async function generateResumeController(req, res) {
  try {
    const {
      personalInfo,
      summary,
      skills,
      experience,
      projects,
      education,
      certifications,
      jobDescription
    } = req.body;

    if (!personalInfo || !personalInfo.name || !personalInfo.email || !personalInfo.phone || !personalInfo.location) {
      return res.status(400).json({ message: "Personal information (name, email, phone, location) is required." });
    }

    const aiResponse = await generateAtsResume({
      personalInfo,
      summary,
      skills: skills || [],
      experience: experience || [],
      projects: projects || [],
      education: education || [],
      certifications: certifications || [],
      jobDescription
    });

    if (!aiResponse) {
      return res.status(500).json({ message: "Failed to generate optimized ATS resume using AI." });
    }

    const resumeData = {
      user: req.user.id,
      atsScoreEstimate: aiResponse.atsScoreEstimate || 75,
      atsFeedback: aiResponse.atsFeedback || [],
      suggestedKeywords: aiResponse.suggestedKeywords || [],
      personalInfo: aiResponse.personalInfo || personalInfo,
      summary: aiResponse.summary || summary,
      skills: aiResponse.skills || skills || [],
      experience: aiResponse.experience || experience || [],
      projects: aiResponse.projects || projects || [],
      education: aiResponse.education || education || [],
      certifications: aiResponse.certifications || certifications || [],
      latexCode: generateLatexFromData(aiResponse)
    };

    const savedResume = await ResumeModel.create(resumeData);

    return res.status(201).json({
      message: "Resume generated successfully",
      resume: savedResume
    });
  } catch (error) {
    console.error("Error generating resume:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function getResumeController(req, res) {
  try {
    const { id } = req.params;
    const isMongoId = mongoose.Types.ObjectId.isValid(id);
    const query = isMongoId ? { _id: id, user: req.user.id } : { uuid: id, user: req.user.id };
    const resume = await ResumeModel.findOne(query);

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json({
      message: "Resume retrieved successfully",
      resume
    });
  } catch (error) {
    console.error("Error fetching resume:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function getAllResumesController(req, res) {
  try {
    const resumes = await ResumeModel.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({
      message: "All resumes retrieved successfully",
      resumes
    });
  } catch (error) {
    console.error("Error fetching resumes:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

async function optimizeUploadedResumeController(req, res) {
  try {
    let resumeText = "";

    // 1. Extract text from the uploaded PDF buffer
    if (req.file) {
      const pdfResult = await new pdfParse.PDFParse(
        new Uint8Array(req.file.buffer)
      ).getText();

      if (typeof pdfResult === "string") {
        resumeText = pdfResult;
      } else if (pdfResult && typeof pdfResult.text === "string") {
        resumeText = pdfResult.text;
      } else if (pdfResult && Array.isArray(pdfResult.pages)) {
        resumeText = pdfResult.pages
          .map((p) => (typeof p === "string" ? p : p.text || ""))
          .join("\n");
      } else {
        resumeText = JSON.stringify(pdfResult);
      }
    } else {
      return res.status(400).json({ message: "Resume PDF is required." });
    }

    const { jobDescription } = req.body;
    if (!jobDescription) {
      return res.status(400).json({ message: "Job description is required." });
    }

    // 2. Call our new AI Service
    const aiResponse = await optimizeUploadedResume(resumeText, jobDescription);

    if (!aiResponse) {
      return res.status(500).json({ message: "Failed to optimize resume using AI." });
    }

    // 3. Prepare data for MongoDB
    const resumeData = {
      user: req.user.id,
      atsScoreEstimate: aiResponse.atsScoreEstimate || 75,
      atsFeedback: aiResponse.atsFeedback || [],
      suggestedKeywords: aiResponse.suggestedKeywords || [],
      personalInfo: aiResponse.personalInfo || {},
      summary: aiResponse.summary || "",
      skills: aiResponse.skills || [],
      experience: aiResponse.experience || [],
      projects: aiResponse.projects || [],
      education: aiResponse.education || [],
      certifications: aiResponse.certifications || [],
      latexCode: generateLatexFromData(aiResponse)
    };

    // 4. Save to Database
    const savedResume = await ResumeModel.create(resumeData);

    return res.status(201).json({
      message: "Resume optimized successfully",
      resume: savedResume
    });
  } catch (error) {
    console.error("Error optimizing resume:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = {
  generateResumeController,
  getResumeController,
  getAllResumesController,
  optimizeUploadedResumeController
};
