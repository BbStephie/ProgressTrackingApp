// routes.js
const router = require("express").Router();
const multer = require("multer");
const fs = require("fs");
const cloudinary = require("../cloudinary.js");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
const textModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const visionModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// ==================== CONTROLLERS ====================
const {
  submitAssessment,
  getSubmissionsByTrainee,
  gradeSubmission,
} = require("../controllers/submission-controller.js");

const {
  adminRegister,
  adminLogIn,
  getAdminDetail,
} = require("../controllers/admin-controller.js");

const {
  sclassCreate,
  sclassList,
  deleteSclass,
  deleteSclasses,
  getSclassDetail,
  getSclassStudents,
} = require("../controllers/class-controller.js");

const {
  complainCreate,
  complainList,
} = require("../controllers/complain-controller.js");

const {
  noticeCreate,
  noticeList,
  deleteNotices,
  deleteNotice,
  updateNotice,
} = require("../controllers/notice-controller.js");

const {
  studentRegister,
  studentLogIn,
  getStudents,
  getStudentDetail,
  deleteStudents,
  deleteStudent,
  updateStudent,
  studentAttendance,
  deleteStudentsByClass,
  updateExamResult,
  clearAllStudentsAttendanceBySubject,
  clearAllStudentsAttendance,
  removeStudentAttendanceBySubject,
  removeStudentAttendance,
} = require("../controllers/student_controller.js");

const {
  subjectCreate,
  classSubjects,
  deleteSubjectsByClass,
  getSubjectDetail,
  deleteSubject,
  freeSubjectList,
  allSubjects,
  findAllSubjects,
  deleteSubjects,
  addSchemeOfWork,
  updateSchemeOfWork,
  markSchemeItemComplete,
  deleteSchemeOfWorkItem,
  getSubjectProgress,
  getTeacherSubject,
} = require("../controllers/subject-controller.js");

const {
  teacherRegister,
  teacherLogIn,
  getTeachers,
  getTeacherDetail,
  deleteTeachers,
  deleteTeachersByClass,
  deleteTeacher,
  updateTeacherSubject,
  teacherAttendance,
} = require("../controllers/teacher-controller.js");

const {
  createAssessment,
  getAssessmentsBySubject,
  deleteAssessment,
  getAllAssessment,
  getAssessmentSubmissions,
  getPendingSubmissionsByTeacher,
} = require("../controllers/assessment-controller.js");

const Teacher = require("../models/teacherSchema.js");

// ==================== MULTER CONFIG ====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync("uploads/"))
      fs.mkdirSync("uploads/", { recursive: true });
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|zip|rar/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error("Invalid file type"));
  },
});

// ==================== GEMINI CHATBOT ROUTES ====================
// ---------------- Text ----------------
router.post("/api/chatbot/text", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const result = await textModel.generateContent(message);
    const reply = await result.response.text(); // async
    res.json({ reply });
  } catch (error) {
    console.error("Gemini text error:", error);
    res.status(500).json({ reply: "Sorry, I'm having trouble responding right now." });
  }
});

// ---------------- Image ----------------
router.post("/api/chatbot/image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ reply: "No image uploaded" });

    const imageData = fs.readFileSync(req.file.path);
    const base64Image = imageData.toString("base64");

    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: req.file.mimetype,
      },
    };

    const result = await visionModel.generateContent([
      "Describe this image in detail:",
      imagePart,
    ]);

    const reply = await result.response.text();

    fs.unlinkSync(req.file.path); // clean up
    res.json({ reply });
  } catch (error) {
    console.error("Gemini vision error:", error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ reply: "Sorry, I couldn't process that image." });
  }
});

// routes/TraineeprogressRoute.js
const { getTraineeProgress } = require("../controllers/progressController");

// routes/TraineeprogressRoute.js
const { getTeacherProgress } = require("../controllers/teacherprogress-controller");

// ==================== ADMIN ====================
router.post("/AdminReg", adminRegister);
router.post("/AdminLogin", adminLogIn);
router.get("/Admin/:id", getAdminDetail);

// ==================== STUDENT ====================
router.post("/StudentReg", studentRegister);
router.post("/StudentLogin", studentLogIn);
router.get("/Students/:id", getStudents);
router.get("/Student/:id", getStudentDetail);
router.delete("/Students/:id", deleteStudents);
router.delete("/StudentsClass/:id", deleteStudentsByClass);
router.delete("/Student/:id", deleteStudent);
router.put("/Student/:id", updateStudent);
router.put("/UpdateExamResult/:id", updateExamResult);
router.put("/StudentAttendance/:id", studentAttendance);
router.put(
  "/RemoveAllStudentsSubAtten/:id",
  clearAllStudentsAttendanceBySubject
);
router.put("/RemoveAllStudentsAtten/:id", clearAllStudentsAttendance);
router.put("/RemoveStudentSubAtten/:id", removeStudentAttendanceBySubject);
router.put("/RemoveStudentAtten/:id", removeStudentAttendance);

// ==================== TEACHER ====================
router.post("/TeacherReg", teacherRegister);
router.post("/TeacherLogin", teacherLogIn);
// Add this route to get all teachers for dropdown
router.get("/Teachers/all", async (req, res) => {
  try {
    const teachers = await Teacher.find({}, "name _id email");
    res.json(teachers);
  } catch (error) {
    console.error("Error fetching teachers:", error);
    res.status(500).json({ message: "Error fetching teachers" });
  }
});

router.get("/Teachers/:id", getTeachers);
router.get("/Teacher/:id", getTeacherDetail);
router.delete("/Teachers/:id", deleteTeachers);
router.delete("/TeachersClass/:id", deleteTeachersByClass);
router.delete("/Teacher/:id", deleteTeacher);
router.put("/TeacherSubject", updateTeacherSubject);
router.post("/TeacherAttendance/:id", teacherAttendance);
router.get("/teacher/:teacherId/progress", getTeacherProgress);

// ==================== NOTICE ====================
router.post("/NoticeCreate", noticeCreate);
router.get("/NoticeList/:id", noticeList);
router.delete("/Notices/:id", deleteNotices);
router.delete("/Notice/:id", deleteNotice);
router.put("/Notice/:id", updateNotice);

// ==================== COMPLAIN ====================
router.post("/ComplainCreate", complainCreate);
router.get("/ComplainList/:id", complainList);

// ==================== SCLASS ====================
router.post("/SclassCreate", sclassCreate);
router.get("/SclassList/:id", sclassList);
router.get("/Sclass/:id", getSclassDetail);
router.get("/Sclass/Students/:id", getSclassStudents);
router.delete("/Sclasses/:id", deleteSclasses);
router.delete("/Sclass/:id", deleteSclass);

// ==================== SUBJECT ====================
router.post("/SubjectCreate", subjectCreate);
router.get("/AllSubjects/:id", allSubjects);
router.get("/AllSubjects", findAllSubjects);
router.get("/ClassSubjects/:id", classSubjects);
router.get("/FreeSubjectList/:id", freeSubjectList);
router.get("/Subject/:id", getSubjectDetail);
router.delete("/Subject/:id", deleteSubject);
router.delete("/Subjects/:id", deleteSubjects);
router.delete("/SubjectsClass/:id", deleteSubjectsByClass);
router.get("/teacher/subjects/:id", getTeacherSubject);

// ==================== SCHEME OF WORK ====================
router.post("/Subject/:subjectId/scheme", addSchemeOfWork);
router.put("/Subject/:subjectId/scheme/:itemId", updateSchemeOfWork);
router.patch("/Subject/:subjectId/scheme/:itemId/complete", markSchemeItemComplete);
router.delete("/Subject/:subjectId/scheme/:itemId", deleteSchemeOfWorkItem);
router.get("/Subject/:subjectId/progress", getSubjectProgress);

// ==================== ASSESSMENTS ====================
router.post("/Assessment", upload.single("contentFile"), createAssessment);
router.get("/Assessment/subject/:subjectId", getAssessmentsBySubject);
router.get("/Assessment", getAllAssessment);
router.delete("/Assessment/:id", deleteAssessment);

// ==================== SUBMISSIONS ====================
router.post("/Assessment/:id/submit", upload.single("submissionFile"), submitAssessment);
router.get("/Assessment/:id/submissions", getAssessmentSubmissions);
router.get("/teacher/:teacherId/pending-submissions", getPendingSubmissionsByTeacher);
router.get("/Submissions/trainee/:traineeId", getSubmissionsByTrainee);
router.put("/submissions/:submissionId/grade", gradeSubmission);

// ================ PROGRESS ROUTES ================
router.get("/progress/test", (req, res) => {
  res.json({
    success: true,
    message: "Progress route is working!",
    timestamp: new Date().toISOString(),
  });
});
router.get("/progress/:traineeId", getTraineeProgress);

// ==================== CLOUDINARY UPLOAD ====================
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "my_uploads",
      resource_type: "auto",
    });

    fs.unlinkSync(req.file.path);
    res.json({ url: result.secure_url });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Upload failed: " + err.message });
  }
});

// ==================== ERROR HANDLING ====================
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File too large" });
    }
    return res.status(400).json({ message: error.message });
  }
  next(error);
});

module.exports = router;