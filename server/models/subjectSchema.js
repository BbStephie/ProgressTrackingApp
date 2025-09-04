const mongoose = require("mongoose");

const schemeOfWorkSchema = new mongoose.Schema({
    week: {
        type: Number,
        required: true,
    },
    topic: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: "",
    },
    deadline: {
        type: Date,
        required: true,
    },
    expectedOutcome: {
        type: String,
        default: "",
    },
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Late'],
        default: 'Pending'
    },
    completedDate: {
        type: Date,
    }
}, { timestamps: true });

const subjectSchema = new mongoose.Schema({
    subName: {
        type: String,
        required: true,
    },
    subCode: {
        type: String,
        required: true,
    },
    sessions: {
        type: String,
        required: true,
    },
    sclassName: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'sclass',
        required: true,
    },
    school: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'admin'
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'teacher',
    },
    schemeOfWork: [schemeOfWorkSchema],
    description: {
        type: String,
        default: "",
    },
    duration: {
        type: String,
        default: "",
    }
}, { timestamps: true });

module.exports = mongoose.model("subject", subjectSchema);