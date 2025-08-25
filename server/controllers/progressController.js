// controllers/progressController.js
const Submission = require('../models/submissionModel');
const Assessment = require('../models/assessmentSchema');
const Subject = require('../models/subjectSchema'); // Assuming this is your course model

exports.getTraineeProgress = async (req, res) => {
  try {
    const { traineeId } = req.params;

    // Fetch all submissions for this trainee with populated assessment details
    const submissions = await Submission.find({ traineeId })
      .populate({
        path: 'assignmentId',
        select: 'title submissionDate subName', // Include submission deadline
        populate: {
          path: 'subName', // Assuming this references the subject/course
          model: 'Subject',
          select: 'subName subCode'
        }
      })
      .sort({ submittedAt: 1 });

    // Group progress by course/subject
    const progressMap = {};

    submissions.forEach(submission => {
      if (!submission.assignmentId || !submission.assignmentId.subName) {
        return; // Skip if assessment or subject is not found
      }

      const courseId = submission.assignmentId.subName._id.toString();
      const courseName = submission.assignmentId.subName.subName;

      // Initialize course progress if not exists
      if (!progressMap[courseId]) {
        progressMap[courseId] = {
          courseId,
          courseName,
          totalSubmissions: 0,
          gradedSubmissions: 0,
          totalScore: 0,
          totalPossibleScore: 0,
          points: 0,
          onTimeSubmissions: 0,
          lateSubmissions: 0,
          submissions: [] // Track individual submissions for detailed analysis
        };
      }

      const courseProgress = progressMap[courseId];
      const assessment = submission.assignmentId;
      const submissionDate = new Date(submission.submittedAt);
      const deadline = new Date(assessment.submissionDate);

      // Count total submissions
      courseProgress.totalSubmissions += 1;

      // Calculate points based on submission timing
      let submissionPoints = 0;
      const isOnTime = submissionDate <= deadline;
      
      if (isOnTime) {
        submissionPoints = 2; // 2 points for on-time submission
        courseProgress.onTimeSubmissions += 1;
      } else {
        submissionPoints = 1; // 1 point for late submission
        courseProgress.lateSubmissions += 1;
      }

      courseProgress.points += submissionPoints;

      // Track graded submissions and scores
      if (submission.status === 'graded' && submission.score !== undefined) {
        courseProgress.gradedSubmissions += 1;
        courseProgress.totalScore += submission.score;
        courseProgress.totalPossibleScore += 100; // Assuming max score is 100
      }

      // Store individual submission details
      courseProgress.submissions.push({
        submissionId: submission._id,
        assessmentTitle: assessment.title,
        submittedAt: submission.submittedAt,
        deadline: assessment.submissionDate,
        isOnTime,
        status: submission.status,
        score: submission.score,
        feedback: submission.feedback,
        points: submissionPoints
      });
    });

    // Calculate final progress metrics
    const progressResult = Object.values(progressMap).map(course => {
      const averageScore = course.gradedSubmissions > 0 
        ? (course.totalScore / course.gradedSubmissions).toFixed(2) 
        : 0;

      const completionRate = course.totalSubmissions > 0 
        ? ((course.gradedSubmissions / course.totalSubmissions) * 100).toFixed(1)
        : 0;

      const onTimeRate = course.totalSubmissions > 0
        ? ((course.onTimeSubmissions / course.totalSubmissions) * 100).toFixed(1)
        : 0;

      return {
        courseId: course.courseId,
        courseName: course.courseName,
        submissions: course.totalSubmissions,
        gradedSubmissions: course.gradedSubmissions,
        averageScore: parseFloat(averageScore),
        points: course.points,
        completionRate: parseFloat(completionRate),
        onTimeRate: parseFloat(onTimeRate),
        onTimeSubmissions: course.onTimeSubmissions,
        lateSubmissions: course.lateSubmissions,
        detailedSubmissions: course.submissions
      };
    });

    // Calculate overall statistics
    const overallStats = {
      totalCourses: progressResult.length,
      totalSubmissions: progressResult.reduce((sum, course) => sum + course.submissions, 0),
      totalPoints: progressResult.reduce((sum, course) => sum + course.points, 0),
      overallAverage: progressResult.length > 0 
        ? (progressResult.reduce((sum, course) => sum + course.averageScore, 0) / progressResult.length).toFixed(2)
        : 0,
      totalOnTimeSubmissions: progressResult.reduce((sum, course) => sum + course.onTimeSubmissions, 0),
      totalLateSubmissions: progressResult.reduce((sum, course) => sum + course.lateSubmissions, 0)
    };

    res.json({
      success: true,
      overallStats,
      courseProgress: progressResult
    });

  } catch (err) {
    console.error('Error fetching trainee progress:', err);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching trainee progress',
      error: err.message 
    });
  }
};