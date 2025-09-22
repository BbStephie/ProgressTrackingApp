import { useEffect, useState } from "react";
import axios from "axios";
import { Box, Typography, Card, CardContent } from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const TeacherProgressPage = ({ teacherId }) => {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let targetTeacherId = teacherId;

    // If no teacherId prop is provided, use the current user's ID from localStorage
    if (!targetTeacherId) {
      const userString = localStorage.getItem("user");
      if (userString) {
        const user = JSON.parse(userString);
        targetTeacherId = user?._id;
      }
    }

    if (!targetTeacherId) {
      setError("Teacher ID is required");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    axios
      .get(`http://localhost:5000/teacher/${targetTeacherId}/progress`)
      .then((res) => {
        setProgress(res.data.progress || []);
      })
      .catch((err) => {
        console.error("Error fetching teacher progress:", err);
        setError("Failed to load teacher progress data");
      })
      .finally(() => setLoading(false));
  }, [teacherId]);

  if (loading) return <div>Loading...</div>;

  if (error) return <div>Error: {error}</div>;

  if (!progress.length) {
    return (
      <Box>
        <Typography variant="h6" color="text.secondary">
          No progress data available for this teacher.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {progress.map((sub) => (
        <Card key={sub.subject} sx={{ mb: 4, p: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {sub.subject}
            </Typography>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  {
                    name: sub.subject,
                    Completed: sub.completionPercent,
                    OnTime:
                      sub.totalTopics > 0
                        ? (sub.onTimeCount / sub.totalTopics) * 100
                        : 0,
                    Late:
                      sub.totalTopics > 0
                        ? (sub.lateCount / sub.totalTopics) * 100
                        : 0,
                  },
                ]}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis dataKey="name" />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 20, 40, 60, 80, 100]}
                  label={{
                    value: "Percentage (%)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />
                <Tooltip />
                <Legend />
                <Bar dataKey="Completed" fill="#4caf50" />
                <Bar dataKey="OnTime" fill="#2196f3" />
                <Bar dataKey="Late" fill="#f44336" />
              </BarChart>
            </ResponsiveContainer>

            <Box sx={{ mt: 2 }}>
              <Typography>
                Completed Topics: {sub.completedTopics}/{sub.totalTopics}
              </Typography>
              <Typography>
                On-Time Completions: {sub.onTimeCount}/{sub.totalTopics}
              </Typography>
              {sub?.lateCount > 0 && (
                <Typography>
                  Average Delay: {sub?.avgDelayDays?.toFixed(1)} days
                </Typography>
              )}
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default TeacherProgressPage;
