const Subject = require("../models/subjectSchema");

const getTeacherProgress = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const subjects = await Subject.find({ teacher: teacherId });

    const progressData = subjects.map((sub) => {
      let totalTopics = 0;
      let completedTopics = 0;
      let onTimeCount = 0;
      let lateDelays = [];

      sub.schemeOfWork.forEach((module) => {
        const deadline = new Date(module.deadline);
        
        module.topics.forEach((topic) => {
          totalTopics++;
          
          if (topic.status === "Completed") {
            completedTopics++;
            
            // Option 1: If topic has completedDate directly
            if (topic.completedDate) {
              const completedDate = new Date(topic.completedDate);
              
              if (completedDate <= deadline) {
                onTimeCount++;
              } else {
                const delayDays = (completedDate - deadline) / (1000 * 60 * 60 * 24);
                lateDelays.push(delayDays);
              }
            }
            
            // Option 2: If you need to check subtopic completion dates
            // Uncomment this section if topics don't have completedDate but subtopics do
            /*
            const completedSubTopics = topic.subTopics.filter(st => st.status === "Completed" && st.completedDate);
            
            if (completedSubTopics.length > 0) {
              // Use the latest completion date among subtopics
              const latestCompletionDate = new Date(Math.max(...completedSubTopics.map(st => new Date(st.completedDate))));
              
              if (latestCompletionDate <= deadline) {
                onTimeCount++;
              } else {
                const delayDays = (latestCompletionDate - deadline) / (1000 * 60 * 60 * 24);
                lateDelays.push(delayDays);
              }
            }
            */
          }
        });
      });

      const avgDelay = lateDelays.length
        ? lateDelays.reduce((a, b) => a + b, 0) / lateDelays.length
        : 0;

      const lateCount = completedTopics - onTimeCount;

      return {
        subject: sub.subName,
        totalTopics,
        completedTopics,
        completionPercent: totalTopics
          ? Math.round((completedTopics / totalTopics) * 100)
          : 0,
        onTimeCount,
        lateCount: Math.max(0, lateCount), // Ensure lateCount is not negative
        avgDelayDays: avgDelay,
      };
    });

    res.json({ teacherId, progress: progressData });
  } catch (error) {
    console.error("Error in getTeacherProgress:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTeacherProgress };