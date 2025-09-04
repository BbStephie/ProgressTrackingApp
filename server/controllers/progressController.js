// controllers/progressController.js
const Submission = require('../models/submissionModel');
const Assessment = require('../models/assessmentSchema');
const Subject = require('../models/subjectSchema');

exports.getTraineeProgress = async (req, res) => {
  try {
    const { traineeId } = req.params;
    
    console.log('📊 Fetching progress for trainee:', traineeId);

    // Validate traineeId
    if (!traineeId || traineeId === 'undefined') {
      return res.status(400).json({
        success: false,
        message: 'Invalid trainee ID provided'
      });
    }

    // Fetch all submissions for this trainee with populated assessment details
    console.log('🔍 Searching for submissions...');
    const submissions = await Submission.find({ traineeId })
      .populate({
        path: 'assignmentId',
        select: 'title submissionDate subName',
        populate: {
          path: 'subject',
          model: 'subject',
          select: 'subName subCode'
        }
      })
      .sort({ submittedAt: 1 });

    console.log(`✅ Found ${submissions.length} submissions`);

    // If no submissions found, return empty progress
    if (!submissions || submissions.length === 0) {
      return res.json({
        success: true,
        message: 'No submissions found for this trainee',
        overallStats: {
          totalCourses: 0,
          totalSubmissions: 0,
          totalPoints: 0,
          overallAverage: 0,
          totalOnTimeSubmissions: 0,
          totalLateSubmissions: 0
        },
        courseProgress: []
      });
    }

    // Group progress by course/subject
    const progressMap = {};
    let processedSubmissions = 0;

    submissions.forEach((submission, index) => {
      console.log(`Processing submission ${index + 1}/${submissions.length}`, submission);
      
      // Skip if assessment or subject is not populated
      if (!submission.assignmentId) {
        console.log('⚠️  Skipping submission - no assessment found');
        return;
      }

      if (!submission.assignmentId.subject) {
        console.log('⚠️  Skipping submission - no subject found');
        return;
      }

      const courseId = submission.assignmentId.subject._id.toString();
      const courseName = submission.assignmentId.subject.subName;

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
          submissions: []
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
        submissionPoints = 2;
        courseProgress.onTimeSubmissions += 1;
      } else {
        submissionPoints = 1;
        courseProgress.lateSubmissions += 1;
      }

      courseProgress.points += submissionPoints;

      // Track graded submissions and scores
      if (submission.status === 'graded' && typeof submission.score === 'number') {
        courseProgress.gradedSubmissions += 1;
        courseProgress.totalScore += submission.score;
        courseProgress.totalPossibleScore += 100;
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

      processedSubmissions++;
    });

    console.log(`✅ Processed ${processedSubmissions} submissions`);

    // Calculate final progress metrics
    const progressResult = Object.values(progressMap).map(course => {
      const averageScore = course.gradedSubmissions > 0 
        ? Number((course.totalScore / course.gradedSubmissions).toFixed(2))
        : 0;

      const completionRate = course.totalSubmissions > 0 
        ? Number(((course.gradedSubmissions / course.totalSubmissions) * 100).toFixed(1))
        : 0;

      const onTimeRate = course.totalSubmissions > 0
        ? Number(((course.onTimeSubmissions / course.totalSubmissions) * 100).toFixed(1))
        : 0;

      return {
        courseId: course.courseId,
        courseName: course.courseName,
        submissions: course.totalSubmissions,
        gradedSubmissions: course.gradedSubmissions,
        averageScore: averageScore,
        points: course.points,
        completionRate: completionRate,
        onTimeRate: onTimeRate,
        onTimeSubmissions: course.onTimeSubmissions,
        lateSubmissions: course.lateSubmissions,
        detailedSubmissions: course.submissions
      };
    });

    // Calculate overall statistics
    const totalSubmissions = progressResult.reduce((sum, course) => sum + course.submissions, 0);
    const totalPoints = progressResult.reduce((sum, course) => sum + course.points, 0);
    const totalOnTime = progressResult.reduce((sum, course) => sum + course.onTimeSubmissions, 0);
    const totalLate = progressResult.reduce((sum, course) => sum + course.lateSubmissions, 0);
    
    const overallAverage = progressResult.length > 0 && progressResult.some(course => course.averageScore > 0)
      ? Number((progressResult.reduce((sum, course) => sum + course.averageScore, 0) / progressResult.filter(course => course.averageScore > 0).length).toFixed(2))
      : 0;

    const overallStats = {
      totalCourses: progressResult.length,
      totalSubmissions: totalSubmissions,
      totalPoints: totalPoints,
      overallAverage: overallAverage,
      totalOnTimeSubmissions: totalOnTime,
      totalLateSubmissions: totalLate
    };

    console.log('📊 Final stats:', overallStats);

    res.json({
      success: true,
      overallStats,
      courseProgress: progressResult
    });

  } catch (err) {
    console.error('❌ Error in getTraineeProgress:', err);
    console.error('Stack trace:', err.stack);
    
    res.status(500).json({ 
      success: false,
      message: 'Error fetching trainee progress',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
};