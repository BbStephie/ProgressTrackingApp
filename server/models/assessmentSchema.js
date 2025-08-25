// models/assessmentSchema.js
const mongoose = require('mongoose');
const crypto = require('crypto');

const assessmentSchema = new mongoose.Schema({
    assessmentId: {
        type: String,
        unique: true,
        default: () => `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`
    },
    title: {
        type: String,
        required: true,
    },
    details: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    // New fields to store the uploaded file details
    fileUrl: {
        type: String, // Stores the secure URL from Cloudinary
        required: false, // Optional, as not all assessments will have a file
    },
    fileName: {
        type: String, // Stores the original name of the uploaded file
        required: false,
    },
    submissionDate: {
        type: Date,
        required: true,
    },
    type: {
        type: String,
        enum: ['project', 'quiz', 'assignment', 'exercise'],
        required: true,
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: true,
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher'
    },
    submissions: [{
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
        },
        submissionContent: String,
        submissionDate: Date,
    }],
}, { timestamps: true });

module.exports = mongoose.model("Assessment", assessmentSchema);