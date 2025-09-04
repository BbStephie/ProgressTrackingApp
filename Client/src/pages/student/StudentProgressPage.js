import { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux"; // Add this import
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const StudentProgressPage = () => {
  // Get current user from Redux instead of URL params
  const { currentUser } = useSelector(state => state.user);
  const traineeId = currentUser?._id; // Get the actual student ID
  
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProgress = async () => {
      if (!traineeId) {
        setError("Student ID not found. Please log in again.");
        setLoading(false);
        return;
      }

      console.log('📊 Fetching progress for trainee:', traineeId);

      try {
        setLoading(true);
        
        // First test if the endpoint is working
        console.log('🧪 Testing progress endpoint...');
        const testRes = await axios.get(`http://localhost:5000/progress/test`);
        console.log('✅ Test response:', testRes.data);
        
        // Now fetch actual progress
        console.log('📈 Fetching actual progress...');
        const res = await axios.get(`http://localhost:5000/progress/${traineeId}`);
        console.log('📊 Progress response:', res.data);
        
        // Handle the response structure from your controller
        if (res.data.success && res.data.courseProgress) {
          setProgress(res.data.courseProgress);
        } else {
          setProgress([]);
        }
        setError(null);
      } catch (err) {
        console.error("❌ Error fetching progress:", err);
        console.error("Error details:", {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
          url: err.config?.url
        });
        
        const errorMessage = err.response?.data?.message || 
                           err.response?.data?.error || 
                           `Failed to fetch progress data (${err.response?.status || 'Network Error'})`;
        setError(errorMessage);
        setProgress([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [traineeId]);

  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">📊 My Progress</h2>
        <div className="text-center">Loading your progress...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">📊 My Progress</h2>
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

  if (!progress || progress.length === 0) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">📊 My Progress</h2>
        <div className="text-center text-gray-500">
          <p>No progress data available yet.</p>
          <p>Complete some assessments to see your progress!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">📊 My Progress</h2>
      
      {/* Overall Stats */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-100 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800">Total Courses</h3>
          <p className="text-2xl font-bold text-blue-600">{progress.length}</p>
        </div>
        <div className="bg-green-100 p-4 rounded-lg">
          <h3 className="font-semibold text-green-800">Total Submissions</h3>
          <p className="text-2xl font-bold text-green-600">
            {progress.reduce((sum, course) => sum + course.submissions, 0)}
          </p>
        </div>
        <div className="bg-yellow-100 p-4 rounded-lg">
          <h3 className="font-semibold text-yellow-800">Total Points</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {progress.reduce((sum, course) => sum + course.points, 0)}
          </p>
        </div>
        <div className="bg-purple-100 p-4 rounded-lg">
          <h3 className="font-semibold text-purple-800">Average Score</h3>
          <p className="text-2xl font-bold text-purple-600">
            {progress.length > 0 
              ? (progress.reduce((sum, course) => sum + course.averageScore, 0) / progress.length).toFixed(1)
              : 0
            }%
          </p>
        </div>
      </div>

      {/* Progress Chart */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <h3 className="text-lg font-semibold mb-4">Course Progress Overview</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={progress} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="courseName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="submissions" fill="#8884d8" name="Total Submissions" />
            <Bar dataKey="averageScore" fill="#82ca9d" name="Average Score %" />
            <Bar dataKey="points" fill="#ffc658" name="Points Earned" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Course Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {progress.map((course) => (
          <div key={course.courseId} className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold text-lg mb-2">{course.courseName}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Submissions:</span>
                <span className="font-medium">{course.submissions}</span>
              </div>
              <div className="flex justify-between">
                <span>Graded:</span>
                <span className="font-medium">{course.gradedSubmissions}</span>
              </div>
              <div className="flex justify-between">
                <span>Average Score:</span>
                <span className="font-medium">{course.averageScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Points:</span>
                <span className="font-medium">{course.points}</span>
              </div>
              <div className="flex justify-between">
                <span>On Time:</span>
                <span className="font-medium text-green-600">{course.onTimeSubmissions}</span>
              </div>
              <div className="flex justify-between">
                <span>Late:</span>
                <span className="font-medium text-red-600">{course.lateSubmissions}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentProgressPage;