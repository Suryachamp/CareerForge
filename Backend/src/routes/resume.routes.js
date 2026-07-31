const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const resumeController = require("../controllers/resume.controller");
const {upload} = require("../middlewares/file.middleware")

const resumeRouter = express.Router();

resumeRouter.post(
  "/generate",
  authMiddleware.authUser,
  resumeController.generateResumeController
);

resumeRouter.post(
  "/optimize-uploaded",
  authMiddleware.authUser,
  upload.single('resume'),
  resumeController.optimizeUploadedResumeController
);

resumeRouter.get(
  "/",
  authMiddleware.authUser,
  resumeController.getAllResumesController
);

resumeRouter.get(
  "/:id",
  authMiddleware.authUser,
  resumeController.getResumeController
);

module.exports = resumeRouter;
