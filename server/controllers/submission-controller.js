const Submission = require('../models/submissionModel.js');
const Assessment = require('../models/assessmentSchema.js');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// ========== Submit Assessment with Progress Tracking ==========
const submitAssessment = async (req, res) => {
  try {
    const assessmentId = req.params.id;
    const { traineeId } = req.body;

     // Validate required data
        if (!assessmentId) {
            return res.status(400).json({
                success: false,
                message: 'Assessment ID is required'
            });
        }

        if (!traineeId) {
            return res.status(400).json({
                success: false,
                message: 'Trainee ID is required'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

           // Upload file to Cloudinary
                const result = await cloudinary.uploader.upload(req.file.path, {
                    folder: 'assessment_submissions',
                    resource_type: 'auto',
                });
        
                // Delete temp file
                fs.unlinkSync(req.file.path);
  

    const submission = new Submission({
     assignmentId: assessmentId,
      traineeId: traineeId,
               fileUrl: result.secure_url,
                   fileName: req.file.originalname,
      submittedAt: new Date()
    });

    await submission.save();
    res.status(201).json({ message: 'Submission successful', submission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
};


// ========== Get Submissions by Trainee with Progress Info ==========
const getSubmissionsByTrainee = async (req, res) => {
  try {
    const { traineeId } = req.params;

    const submissions = await Submission.find({ traineeId })
      .populate({
        path: 'assignmentId',
        select: 'title details submissionDate type',
        populate: {
          path: 'subName',
          select: 'subName subCode'
        }
      })
      .populate({
        path: 'gradedBy',
        select: 'name email'
      })
      .sort({ submittedAt: -1 }); // Most recent first

      console.log("Submission: ", submissions)

    if (submissions.length === 0) {
      return res.json({ 
        message: 'No submissions found', 
        submissions: [],
        summary: {
          totalSubmissions: 0,
          gradedSubmissions: 0,
          pendingSubmissions: 0,
          totalPoints: 0,
          averageScore: 0
        }
      });
    }

    // Calculate summary statistics
    let totalPoints = 0;
    let totalScore = 0;
    let gradedCount = 0;
    let onTimeCount = 0;

    const formatted = submissions.map(sub => {
      const submissionDate = new Date(sub.submittedAt);
      const deadline = new Date(sub.assignmentId.submissionDate);
      const isOnTime = submissionDate <= deadline;
      const pointsEarned = isOnTime ? 2 : 1;

      totalPoints += pointsEarned;
      if (isOnTime) onTimeCount++;

      if (sub.status === 'graded' && sub.score !== undefined) {
        totalScore += sub.score;
        gradedCount++;
      }

      return {
        submissionId: sub._id,
        assignment: {
          id: sub.assignmentId._id,
          title: sub.assignmentId.title,
          details: sub.assignmentId.details,
          type: sub.assignmentId.type,
          dueDate: sub.assignmentId.submissionDate,
          subject: sub.assignmentId.subName ? {
            name: sub.assignmentId.subName.subName,
            code: sub.assignmentId.subName.subCode
          } : null
        },
        fileUrl: sub.fileUrl,
        fileName: sub.fileName,
        status: sub.status,
        score: sub.score || null,
        feedback: sub.feedback || null,
        gradedAt: sub.gradedAt || null,
        gradedBy: sub.gradedBy ? { 
          name: sub.gradedBy.name, 
          email: sub.gradedBy.email 
        } : null,
        submittedAt: sub.submittedAt,
        deadline: sub.assignmentId.submissionDate,
        isOnTime: isOnTime,
        pointsEarned: pointsEarned,
        submissionStatus: isOnTime ? 'On Time' : 'Late'
      };
    });

    const summary = {
      totalSubmissions: submissions.length,
      gradedSubmissions: gradedCount,
      pendingSubmissions: submissions.length - gradedCount,
      totalPoints: totalPoints,
      averageScore: gradedCount > 0 ? (totalScore / gradedCount).toFixed(2) : 0,
      onTimeSubmissions: onTimeCount,
      lateSubmissions: submissions.length - onTimeCount,
      onTimeRate: ((onTimeCount / submissions.length) * 100).toFixed(1)
    };

    return res.json({ 
      submissions: formatted,
      summary: summary
    });

  } catch (error) {
    console.error('Error fetching submissions:', error);
    return res.status(500).json({ 
      message: 'Server error while fetching submissions',
      error: error.message 
    });
  }
};

// ========== Grade Submission with Progress Update ==========
const gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, feedback, gradedBy } = req.body;

    if (!submissionId) {
      return res.status(400).json({ message: 'Submission ID is required' });
    }

    if (score !== undefined && (score < 0 || score > 100)) {
      return res.status(400).json({ message: 'Score must be between 0 and 100' });
    }

    const submission = await Submission.findById(submissionId)
      .populate('assignmentId')
      .populate('traineeId', 'name email');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Update grading fields
    submission.score = score ?? submission.score;
    submission.feedback = feedback ?? submission.feedback;
    submission.gradedBy = gradedBy ?? submission.gradedBy;
    submission.status = 'graded';
    submission.gradedAt = new Date();

    await submission.save();

    // Calculate points earned (including submission timing)
    const submissionDate = new Date(submission.submittedAt);
    const deadline = new Date(submission.assignmentId.submissionDate);
    const isOnTime = submissionDate <= deadline;
    const pointsEarned = isOnTime ? 2 : 1;

    // Provide detailed response
    const response = {
      message: 'Submission graded successfully',
      submission: {
        id: submission._id,
        trainee: {
          id: submission.traineeId._id,
          name: submission.traineeId.name,
          email: submission.traineeId.email
        },
        assignment: {
          id: submission.assignmentId._id,
          title: submission.assignmentId.title
        },
        score: submission.score,
        feedback: submission.feedback,
        gradedAt: submission.gradedAt,
        submissionTiming: {
          submittedAt: submission.submittedAt,
          deadline: deadline,
          isOnTime: isOnTime,
          pointsEarned: pointsEarned
        }
      }
    };

    res.status(200).json(response);

  } catch (error) {
    console.error('Error grading submission:', error);
    res.status(500).json({ 
      message: 'Server error while grading submission', 
      error: error.message 
    });
  }
};

module.exports = {
  submitAssessment,
  getSubmissionsByTrainee,
  gradeSubmission,
};