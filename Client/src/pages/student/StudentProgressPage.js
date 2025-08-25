import { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const StudentProgressPage = ({ traineeId }) => {
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await axios.get(`/api/progress/${traineeId}`);
        setProgress(res.data);
      } catch (err) {
        console.error("Error fetching progress:", err);
      }
    };
    fetchProgress();
  }, [traineeId]);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">📊 My Progress</h2>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={progress} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="courseName" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="submissions" fill="#8884d8" name="Assessments Submitted" />
          <Bar dataKey="averageScore" fill="#82ca9d" name="Average Score" />
          <Bar dataKey="points" fill="#ffc658" name="Points" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StudentProgressPage;
