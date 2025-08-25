// assessment-controller.js
const fs = require('fs');
const cloudinary = require('../cloudinary.js');

const Assessment = require('../models/assessmentSchema');
const Submission = require('../models/submissionModel');
const Subject = require('../models/subjectSchema');
const Student = require('../models/studentSchema');
const Teacher = require('../models/teacherSchema');

const createAssessment = async (req, res) => {
    try {
        console.log('Received body:', req.body);
        console.log('Received file:', req.file);

        let assessmentData = { ...req.body };

        // Handle file upload if present
        if (req.file) {
            try {
                console.log('Attempting to upload file to Cloudinary...');
                console.log('File path:', req.file.path);
                console.log('File exists:', fs.existsSync(req.file.path));

                // Upload file to Cloudinary
                const result = await cloudinary.uploader.upload(req.file.path, {
                    folder: 'assessments_files',
                    resource_type: 'auto',
                });

                console.log('Cloudinary upload successful:', result.secure_url);

                // Add the file URL to assessment data
                assessmentData.fileUrl = result.secure_url;
                assessmentData.fileName = req.file.originalname;

                // Delete temp file after successful upload
                try {
                    fs.unlinkSync(req.file.path);
                    console.log('Temporary file deleted successfully');
                } catch (deleteError) {
                    console.warn('Could not delete temp file:', deleteError.message);
                }
            } catch (uploadError) {
                console.error('File upload error:', uploadError);
                
                // Clean up temp file even if upload fails
                try {
                    if (fs.existsSync(req.file.path)) {
                        fs.unlinkSync(req.file.path);
                    }
                } catch (deleteError) {
                    console.warn('Could not delete temp file after upload failure:', deleteError);
                }

                return res.status(500).json({
                    message: 'File upload failed',
                    error: uploadError.message
                });
            }
        } else {
            console.log('No file uploaded');
        }

        // Ensure required fields are present
        if (!assessmentData.title || !assessmentData.details || !assessmentData.content) {
            return res.status(400).json({
                message: 'Missing required fields: title, details, and content are required'
            });
        }

        // Validate date
        if (!assessmentData.submissionDate) {
            return res.status(400).json({
                message: 'Submission date is required'
            });
        }

        // Validate subject
        if (!assessmentData.subject) {
            return res.status(400).json({
                message: 'Subject is required'
            });
        }

        console.log('Assessment data before saving:', assessmentData);

        // Create and save assessment
        const newAssessment = new Assessment(assessmentData);
        const savedAssessment = await newAssessment.save();

        console.log('Assessment created successfully:', savedAssessment);
        res.status(201).json(savedAssessment);

    } catch (error) {
        console.error('Error while saving assessment:', error);

        // Clean up temp file if it exists
        if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (deleteError) {
                console.warn('Could not delete temp file after error:', deleteError);
            }
        }

        // Provide more specific error messages
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                message: 'Validation Error',
                details: validationErrors
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Duplicate assessment ID'
            });
        }

        res.status(500).json({
            message: 'Internal server error',
            error: error.message
        });
    }
};

const getAssessmentsBySubject = async (req, res) => {
    try {
        const assessments = await Assessment.find({ subject: req.params.subjectId });
        res.status(200).json(assessments);
    } catch (error) {
        console.error('Error fetching assessments by subject:', error);
        res.status(500).json({ message: error.message });
    }
};

const getAllAssessment = async (req, res) => {
    try {
        const { traineeId } = req.query;

        if (traineeId) {
            // Special handling for trainee - get assessments with their submission status
            return await getAssessmentsForTrainee(req, res);
        }

        // Get all assessments with all submissions (for admin/teacher view)
        const assessments = await Assessment.find().sort({ createdAt: -1 });

        const assessmentsWithSubmissions = await Promise.all(
            assessments.map(async (assessment) => {
                const submissions = await Submission.find({
                    assignmentId: assessment._id
                }).populate('traineeId', 'name rollNum');

                return {
                    ...assessment.toObject(),
                    submissions: submissions
                };
            })
        );

        res.status(200).json(assessmentsWithSubmissions);
    } catch (error) {
        console.error('Error fetching assessments:', error);
        res.status(500).json({ message: error.message });
    }
};

// New function specifically for trainee assessment fetching
const getAssessmentsForTrainee = async (req, res) => {
    try {
        const { traineeId } = req.query;
        
        if (!traineeId) {
            return res.status(400).json({ message: 'Trainee ID is required' });
        }

        console.log('Fetching assessments for trainee:', traineeId);

        // Get all assessments
        const assessments = await Assessment.find({}).sort({ createdAt: -1 });

        // For each assessment, get the trainee's submission if it exists
        const assessmentsWithSubmissionInfo = await Promise.all(
            assessments.map(async (assessment) => {
                const assessmentObj = assessment.toObject();
                
                // Find trainee's submission for this assessment
                const traineeSubmission = await Submission.findOne({
                    assignmentId: assessment._id,
                    traineeId: traineeId
                });

                // Return assessment with submission info in the format expected by frontend
                return {
                    ...assessmentObj,
                    submissions: traineeSubmission ? [traineeSubmission] : []
                };
            })
        );

        console.log(`Found ${assessmentsWithSubmissionInfo.length} assessments for trainee`);
        res.status(200).json(assessmentsWithSubmissionInfo);
    } catch (error) {
        console.error('Error fetching assessments for trainee:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
};

const deleteAssessment = async (req, res) => {
    try {
        const deletedAssessment = await Assessment.findByIdAndDelete(req.params.id);
        if (!deletedAssessment) {
            return res.status(404).json({ message: "Assessment not found" });
        }

        // Delete file from Cloudinary if it exists
        if (deletedAssessment.fileUrl) {
            try {
                // Extract public_id from URL
                const urlParts = deletedAssessment.fileUrl.split('/');
                const filename = urlParts[urlParts.length - 1];
                const publicId = `assessments_files/${filename.split('.')[0]}`;
                
                await cloudinary.uploader.destroy(publicId);
                console.log('File deleted from Cloudinary');
            } catch (cloudinaryError) {
                console.warn('Could not delete file from Cloudinary:', cloudinaryError);
            }
        }

        // Also delete related submissions
        await Submission.deleteMany({ assignmentId: req.params.id });

        res.status(200).json({ message: "Assessment deleted successfully" });
    } catch (error) {
        console.error('Error deleting assessment:', error);
        res.status(500).json({ message: error.message });
    }
};

const submitAssessment = async (req, res) => {
    try {
        console.log('Submit request received:', {
            params: req.params,
            body: req.body,
            file: req.file ? 'File present' : 'No file'
        });

        const assessmentId = req.params.id;
        const traineeId = req.body.traineeId;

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

        // Check if assessment exists
        const assessment = await Assessment.findById(assessmentId);
        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'Assessment not found'
            });
        }

        // Check if trainee already submitted this assessment
        const existingSubmission = await Submission.findOne({
            assignmentId: assessmentId,
            traineeId: traineeId
        });

        if (existingSubmission) {
            return res.status(400).json({
                success: false,
                message: 'Assessment already submitted'
            });
        }

        // Upload file to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'assessment_submissions',
            resource_type: 'auto',
        });

        // Delete temp file
        fs.unlinkSync(req.file.path);

        // Create new submission
        const newSubmission = await Submission.create({
            assignmentId: assessmentId,
            traineeId: traineeId,
            fileUrl: result.secure_url,
            fileName: req.file.originalname,
            status: 'pending',
        });

        console.log('Submission created successfully:', newSubmission);

        res.status(201).json({
            success: true,
            message: 'Assessment submitted successfully',
            submission: newSubmission
        });

    } catch (error) {
        console.error('Error submitting assessment:', error);
        res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
};

const getAssessmentSubmissions = async (req, res) => {
    try {
        // Find all submissions for the given assessment ID
        const submissions = await Submission.find({
                assignmentId: req.params.id
            })
            .populate({
                path: 'traineeId',
                select: 'name className'
            })
            .sort({
                submittedAt: 'desc'
            });

        if (!submissions || submissions.length === 0) {
            return res.status(404).json({
                message: 'No submissions found for this assessment'
            });
        }

        res.status(200).json(submissions);
    } catch (error) {
        console.error('Error fetching submissions:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: error.message
        });
    }
};

const getPendingSubmissionsByTeacher = async (req, res) => {
    try {
        const teacherId = req.params.teacherId;

        // Find the teacher to get their assigned subject
        const teacher = await Teacher.findById(teacherId);
        if (!teacher || !teacher.teachSubject) {
            return res.status(404).json({
                message: 'Teacher or subject not found'
            });
        }

        // Find all assessments associated with the teacher's subject
        const assessments = await Assessment.find({
            subject: teacher.teachSubject
        });
        const assessmentIds = assessments.map(a => a._id);

        // Find all submissions for those assessments that are pending
        const pendingSubmissions = await Submission.find({
            assignmentId: {
                $in: assessmentIds
            },
            status: 'pending'
        });

        res.status(200).json({
            count: pendingSubmissions.length
        });

    } catch (error) {
        console.error('Error fetching pending submissions:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: error.message
        });
    }
};

module.exports = {
    createAssessment,
    getAssessmentsBySubject,
    deleteAssessment,
    submitAssessment,
    getAllAssessment,
    getAssessmentSubmissions,
    getPendingSubmissionsByTeacher,
    getAssessmentsForTrainee, // Export the new function
};