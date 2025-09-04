const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assessment',
        required: true,
    },
    traineeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'student',
        required: true,
    },
    fileUrl: {
        type: String,
        required: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'graded', 'late', 'resubmitted'],
        default: 'pending',
    },
    submittedAt: {
        type: Date,
        default: Date.now,
    },

    // Timing and points tracking
    isOnTime: {
        type: Boolean,
        default: true,
    },
    pointsEarned: {
        type: Number,
        default: 0,
    },

    // Grading fields
    score: {
        type: Number,
        min: 0,
        max: 100,
    },
    feedback: {
        type: String,
        trim: true,
    },
    gradedAt: {
        type: Date,
    },
    gradedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'teacher',
    },

    // Additional metadata
    attemptNumber: {
        type: Number,
        default: 1,
    },
    originalSubmissionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Submission',
    }
}, {
    timestamps: true
});

// Indexes for better query performance
submissionSchema.index({ assignmentId: 1, traineeId: 1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ traineeId: 1, submittedAt: -1 });
submissionSchema.index({ gradedBy: 1, status: 1 });

// Pre-save middleware to calculate points based on submission timing
submissionSchema.pre('save', async function(next) {
    if (this.isNew || this.isModified('submittedAt')) {
        try {
            // Get the assessment to check deadline
            const Assessment = mongoose.model('Assessment');
            const assessment = await Assessment.findById(this.assignmentId);
            
            if (assessment) {
                const submissionDate = new Date(this.submittedAt);
                const deadline = new Date(assessment.submissionDate);
                
                this.isOnTime = submissionDate <= deadline;
                this.pointsEarned = this.isOnTime ? 2 : 1; // 2 points for on-time, 1 for late
                
                // Update status if late
                if (!this.isOnTime && this.status === 'pending') {
                    this.status = 'late';
                }
            }
        } catch (error) {
            console.error('Error calculating submission points:', error);
        }
    }
    next();
});

// Instance method to get submission summary
submissionSchema.methods.getSubmissionSummary = function() {
    return {
        id: this._id,
        assignmentId: this.assignmentId,
        traineeId: this.traineeId,
        fileName: this.fileName,
        status: this.status,
        score: this.score,
        isOnTime: this.isOnTime,
        pointsEarned: this.pointsEarned,
        submittedAt: this.submittedAt,
        gradedAt: this.gradedAt
    };
};

// Static method to get trainee progress summary
submissionSchema.statics.getTraineeProgressSummary = async function(traineeId) {
    const pipeline = [
        { $match: { traineeId: mongoose.Types.ObjectId(traineeId) } },
        {
            $lookup: {
                from: 'assessments',
                localField: 'assignmentId',
                foreignField: '_id',
                as: 'assignment'
            }
        },
        { $unwind: '$assignment' },
        {
            $group: {
                _id: '$assignment.title', // <- changed from subName
                totalSubmissions: { $sum: 1 },
                totalPoints: { $sum: '$pointsEarned' },
                totalScore: { $sum: { $ifNull: ['$score', 0] } },
                gradedSubmissions: {
                    $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] }
                },
                onTimeSubmissions: {
                    $sum: { $cond: ['$isOnTime', 1, 0] }
                }
            }
        },
        {
            $project: {
                assessmentTitle: '$_id', // renamed for clarity
                totalSubmissions: 1,
                totalPoints: 1,
                averageScore: {
                    $cond: [
                        { $gt: ['$gradedSubmissions', 0] },
                        { $divide: ['$totalScore', '$gradedSubmissions'] },
                        0
                    ]
                },
                completionRate: {
                    $multiply: [
                        { $divide: ['$gradedSubmissions', '$totalSubmissions'] },
                        100
                    ]
                },
                onTimeRate: {
                    $multiply: [
                        { $divide: ['$onTimeSubmissions', '$totalSubmissions'] },
                        100
                    ]
                }
            }
        }
    ];

    return this.aggregate(pipeline);
};


module.exports = mongoose.model('Submission', submissionSchema);