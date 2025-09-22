const mongoose = require("mongoose");

const subTopicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
  completedDate: Date,
});

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subTopics: [subTopicSchema],
  status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
  completedDate: Date, 
});

const schemeOfWorkSchema = new mongoose.Schema({
  moduleTitle: { type: String },
  topics: [topicSchema],
  deadline: Date,
  details: { type: String },
});

const subjectSchema = new mongoose.Schema(
  {
    subName: {
      type: String,
      required: true,
    },
    subCode: {
      type: String,
      required: true,
      unique: true,
    },
    schemeOfWork: [schemeOfWorkSchema],
    sessions: {
      type: String,
      required: true,
    },
    sclassName: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "sclass",
      required: true,
    },
    school: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "admin",
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "teacher",
    },
    schemeOfWork: [schemeOfWorkSchema],
    description: {
      type: String,
      default: "",
    },
    duration: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("subject", subjectSchema);
