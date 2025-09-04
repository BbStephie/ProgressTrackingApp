const Subject = require('../models/subjectSchema.js');
const Teacher = require('../models/teacherSchema.js');
const Student = require('../models/studentSchema.js');

const subjectCreate = async (req, res) => {
    try {
        const subjects = req.body.subjects.map((subject) => ({
            subName: subject.subName,
            subCode: subject.subCode,
            sessions: subject.sessions,
        }));

        const existingSubjectBySubCode = await Subject.findOne({
            'subjects.subCode': subjects[0].subCode,
            school: req.body.adminID,
        });

        if (existingSubjectBySubCode) {
            res.send({ message: 'Sorry this subcode must be unique as it already exists' });
        } else {
            const newSubjects = subjects.map((subject) => ({
                ...subject,
                sclassName: req.body.sclassName,
                school: req.body.adminID,
            }));

            const result = await Subject.insertMany(newSubjects);
            res.send(result);
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const allSubjects = async (req, res) => {
    try {
        let subjects = await Subject.find({ school: req.params.id })
            .populate("sclassName", "sclassName")
        if (subjects.length > 0) {
            res.send(subjects)
        } else {
            res.send({ message: "No subjects found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

// findAllSubjects
const findAllSubjects = async (req, res) => {
    try {
        let subjects = await Subject.find()
            .populate("sclassName", "sclassName")
        if (subjects.length > 0) {
            res.send(subjects)
        } else {
            res.send({ message: "No subjects found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};


const classSubjects = async (req, res) => {
    try {
        let subjects = await Subject.find({ sclassName: req.params.id })
        if (subjects.length > 0) {
            res.send(subjects)
        } else {
            res.send({ message: "No subjects found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const freeSubjectList = async (req, res) => {
    try {
        let subjects = await Subject.find({ sclassName: req.params.id, teacher: { $exists: false } });
        if (subjects.length > 0) {
            res.send(subjects);
        } else {
            res.send({ message: "No subjects found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const getSubjectDetail = async (req, res) => {
    try {
        let subject = await Subject.findById(req.params.id);
        if (subject) {
            subject = await subject.populate("sclassName", "sclassName")
            subject = await subject.populate("teacher", "name")
            res.send(subject);
        }
        else {
            res.send({ message: "No subject found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
}

const deleteSubject = async (req, res) => {
    try {
        const deletedSubject = await Subject.findByIdAndDelete(req.params.id);

        // Set the teachSubject field to null in teachers
        await Teacher.updateOne(
            { teachSubject: deletedSubject._id },
            { $unset: { teachSubject: "" }, $unset: { teachSubject: null } }
        );

        // Remove the objects containing the deleted subject from students' examResult array
        await Student.updateMany(
            {},
            { $pull: { examResult: { subName: deletedSubject._id } } }
        );

        // Remove the objects containing the deleted subject from students' attendance array
        await Student.updateMany(
            {},
            { $pull: { attendance: { subName: deletedSubject._id } } }
        );

        res.send(deletedSubject);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteSubjects = async (req, res) => {
    try {
        const deletedSubjects = await Subject.deleteMany({ school: req.params.id });

        // Set the teachSubject field to null in teachers
        await Teacher.updateMany(
            { teachSubject: { $in: deletedSubjects.map(subject => subject._id) } },
            { $unset: { teachSubject: "" }, $unset: { teachSubject: null } }
        );

        // Set examResult and attendance to null in all students
        await Student.updateMany(
            {},
            { $set: { examResult: null, attendance: null } }
        );

        res.send(deletedSubjects);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteSubjectsByClass = async (req, res) => {
    try {
        const deletedSubjects = await Subject.deleteMany({ sclassName: req.params.id });

        // Set the teachSubject field to null in teachers
        await Teacher.updateMany(
            { teachSubject: { $in: deletedSubjects.map(subject => subject._id) } },
            { $unset: { teachSubject: "" }, $unset: { teachSubject: null } }
        );

        // Set examResult and attendance to null in all students
        await Student.updateMany(
            {},
            { $set: { examResult: null, attendance: null } }
        );

        res.send(deletedSubjects);
    } catch (error) {
        res.status(500).json(error);
    }
};


const addSchemeOfWork = async (req, res) => {
    try {
        const { subjectId } = req.params;
        const { week, topic, description, deadline, expectedOutcome } = req.body;

        const subject = await Subject.findById(subjectId);
        if (!subject) {
            return res.status(404).json({ message: "Subject not found" });
        }

        // Check if week already exists
        const existingWeek = subject.schemeOfWork.find(item => item.week === week);
        if (existingWeek) {
            return res.status(400).json({ message: "Week already exists in scheme of work" });
        }

        subject.schemeOfWork.push({
            week,
            topic,
            description,
            deadline: new Date(deadline),
            expectedOutcome
        });

        // Sort by week number
        subject.schemeOfWork.sort((a, b) => a.week - b.week);

        await subject.save();
        res.status(201).json({ message: "Scheme of work item added successfully", subject });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateSchemeOfWork = async (req, res) => {
    try {
        const { subjectId, itemId } = req.params;
        const updates = req.body;

        const subject = await Subject.findById(subjectId);
        if (!subject) {
            return res.status(404).json({ message: "Subject not found" });
        }

        const item = subject.schemeOfWork.id(itemId);
        if (!item) {
            return res.status(404).json({ message: "Scheme of work item not found" });
        }

        Object.keys(updates).forEach(key => {
            if (key === 'deadline' && updates[key]) {
                item[key] = new Date(updates[key]);
            } else {
                item[key] = updates[key];
            }
        });

        await subject.save();
        res.json({ message: "Scheme of work item updated successfully", subject });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const markSchemeItemComplete = async (req, res) => {
    try {
        const { subjectId, itemId } = req.params;
        const { teacherId } = req.body;

        const subject = await Subject.findById(subjectId);
        if (!subject) {
            return res.status(404).json({ message: "Subject not found" });
        }

        const item = subject.schemeOfWork.id(itemId);
        if (!item) {
            return res.status(404).json({ message: "Scheme of work item not found" });
        }

        const now = new Date();
        item.status = now > item.deadline ? 'Late' : 'Completed';
        item.completedDate = now;
        item.completedBy = teacherId;

        await subject.save();
        res.json({ message: "Scheme of work item marked as complete", subject });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteSchemeOfWorkItem = async (req, res) => {
    try {
        const { subjectId, itemId } = req.params;

        const subject = await Subject.findById(subjectId);
        if (!subject) {
            return res.status(404).json({ message: "Subject not found" });
        }

        subject.schemeOfWork.id(itemId).remove();
        await subject.save();

        res.json({ message: "Scheme of work item deleted successfully", subject });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getSubjectProgress = async (req, res) => {
    try {
        const { subjectId } = req.params;

        const subject = await Subject.findById(subjectId)
            .populate("sclassName", "sclassName")
            .populate("teacher", "name")
            .populate("schemeOfWork.completedBy", "name");

        if (!subject) {
            return res.status(404).json({ message: "Subject not found" });
        }

        // Calculate progress statistics
        const totalItems = subject.schemeOfWork.length;
        const completedItems = subject.schemeOfWork.filter(item => item.status === 'Completed').length;
        const lateItems = subject.schemeOfWork.filter(item => item.status === 'Late').length;
        const pendingItems = subject.schemeOfWork.filter(item => item.status === 'Pending').length;

        // Check for overdue items and update status
        const now = new Date();
        let hasUpdates = false;
        subject.schemeOfWork.forEach(item => {
            if (item.status === 'Pending' && now > item.deadline) {
                item.status = 'Late';
                hasUpdates = true;
            }
        });

        if (hasUpdates) {
            await subject.save();
        }

        const progress = {
            subject,
            statistics: {
                total: totalItems,
                completed: completedItems,
                late: lateItems,
                pending: pendingItems,
                completionPercentage: totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0
            }
        };

        res.json(progress);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    subjectCreate, 
    freeSubjectList, 
    classSubjects,
    getSubjectDetail, 
    deleteSubjectsByClass, 
    deleteSubjects, 
    deleteSubject, 
    allSubjects, 
    findAllSubjects,
    addSchemeOfWork,
    updateSchemeOfWork, 
    markSchemeItemComplete,
    deleteSchemeOfWorkItem,
    getSubjectProgress
};