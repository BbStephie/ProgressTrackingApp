import { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const AllTraineesProgressPage = () => {
  const [allProgress, setAllProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTrainee, setSelectedTrainee] = useState(null);

  useEffect(() => {
    const fetchAllTraineesProgress = async () => {
      try {
        setLoading(true);
        
        // First, get all students/trainees
        const studentsRes = await axios.get(`http://localhost:5000/Students/all`); // Adjust endpoint
        const trainees = studentsRes.data;

        // Then fetch progress for each trainee
        const progressPromises = trainees.map(async (trainee) => {
          try {
            const progressRes = await axios.get(`http://localhost:5000/progress/${trainee._id}`);
            return {
              traineeId: trainee._id,
              traineeName: trainee.name,
              traineeEmail: trainee.email,
              progress: progressRes.data.success ? progressRes.data : null
            };
          } catch (err) {
            console.error(`Error fetching progress for ${trainee.name}:`, err);
            return {
              traineeId: trainee._id,
              traineeName: trainee.name,
              traineeEmail: trainee.email,
              progress: null,
              error: err.message
            };
          }
        });

        const results = await Promise.all(progressPromises);
        setAllProgress(results);
        setError(null);
      } catch (err) {
        console.error("Error fetching trainees:", err);
        setError("Failed to fetch trainee data");
      } finally {
        setLoading(false);
      }
    };

    fetchAllTraineesProgress();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">📊 All Trainees Progress</h2>
        <div className="text-center">Loading progress data for all trainees...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">📊 All Trainees Progress</h2>
        <div className="text-red-500 text-center">
          <p>Error: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Prepare data for overview chart
  const overviewData = allProgress
    .filter(trainee => trainee.progress && trainee.progress.overallStats)
    .map(trainee => ({
      name: trainee.traineeName.split(' ')[0], // First name only for chart
      totalSubmissions: trainee.progress.overallStats.totalSubmissions,
      totalPoints: trainee.progress.overallStats.totalPoints,
      overallAverage: parseFloat(trainee.progress.overallStats.overallAverage)
    }));

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">📊 All Trainees Progress</h2>
      
      {/* Overview Statistics */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-100 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800">Total Trainees</h3>
          <p className="text-2xl font-bold text-blue-600">{allProgress.length}</p>
        </div>
        <div className="bg-green-100 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800">Active Trainees</h3>
          <p className="text-2xl font-bold text-green-600">
            {allProgress.filter(t => t.progress && t.progress.overallStats?.totalSubmissions > 0).length}
          </p>
        </div>
        <div className="bg-yellow-100 p-4 rounded-lg">
          <h3 className="font-semibold text-yellow-800">Total Submissions</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {allProgress.reduce((sum, t) => sum + (t.progress?.overallStats?.totalSubmissions || 0), 0)}
          </p>
        </div>
        <div className="bg-purple-100 p-4 rounded-lg">
          <h3 className="font-semibold text-purple-800">Avg Performance</h3>
          <p className="text-2xl font-bold text-purple-600">
            {allProgress.length > 0 
              ? (allProgress.reduce((sum, t) => sum + parseFloat(t.progress?.overallStats?.overallAverage || 0), 0) / allProgress.length).toFixed(1)
              : 0
            }%
          </p>
        </div>
      </div>

      {/* Overview Chart */}
      {overviewData.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold mb-4">Trainees Overview</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={overviewData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalSubmissions" fill="#8884d8" name="Total Submissions" />
              <Bar dataKey="overallAverage" fill="#82ca9d" name="Average Score %" />
              <Bar dataKey="totalPoints" fill="#ffc658" name="Total Points" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Individual Trainee Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allProgress.map((trainee) => (
          <div key={trainee.traineeId} className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-lg">{trainee.traineeName}</h3>
                <p className="text-sm text-gray-600">{trainee.traineeEmail}</p>
              </div>
              <button
                onClick={() => setSelectedTrainee(selectedTrainee === trainee.traineeId ? null : trainee.traineeId)}
                className="text-blue-500 hover:text-blue-700 text-sm"
              >
                {selectedTrainee === trainee.traineeId ? 'Hide Details' : 'View Details'}
              </button>
            </div>

            {trainee.progress && trainee.progress.overallStats ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Courses:</span>
                  <span className="font-medium">{trainee.progress.overallStats.totalCourses}</span>
                </div>
                <div className="flex justify-between">
                  <span>Submissions:</span>
                  <span className="font-medium">{trainee.progress.overallStats.totalSubmissions}</span>
                </div>
                <div className="flex justify-between">
                  <span>Points:</span>
                  <span className="font-medium">{trainee.progress.overallStats.totalPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average:</span>
                  <span className="font-medium">{trainee.progress.overallStats.overallAverage}%</span>
                </div>
                <div className="flex justify-between">
                  <span>On Time:</span>
                  <span className="font-medium text-green-600">{trainee.progress.overallStats.totalOnTimeSubmissions}</span>
                </div>
                <div className="flex justify-between">
                  <span>Late:</span>
                  <span className="font-medium text-red-600">{trainee.progress.overallStats.totalLateSubmissions}</span>
                </div>
              </div>
            ) : (
              <div className="text-gray-500 text-sm">
                {trainee.error ? `Error: ${trainee.error}` : 'No progress data available'}
              </div>
            )}

            {/* Detailed View */}
            {selectedTrainee === trainee.traineeId && trainee.progress && trainee.progress.courseProgress && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="font-semibold mb-2">Course Details:</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {trainee.progress.courseProgress.map((course) => (
                    <div key={course.courseId} className="bg-gray-50 p-2 rounded text-xs">
                      <div className="font-medium">{course.courseName}</div>
                      <div className="flex justify-between mt-1">
                        <span>Submissions: {course.submissions}</span>
                        <span>Score: {course.averageScore}%</span>
                        <span>Points: {course.points}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {allProgress.length === 0 && (
        <div className="text-center text-gray-500 mt-8">
          <p>No trainees found in the system.</p>
        </div>
      )}
    </div>
  );
};

export default AllTraineesProgressPage;