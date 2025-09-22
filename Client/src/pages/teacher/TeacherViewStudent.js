import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getUserDetails } from "../../redux/userRelated/userHandle";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Collapse,
  Table,
  TableBody,
  TableHead,
  Typography,
  Container,
  Tab,
  Divider,
  CardContent,
  Card,
  Grid,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";

import {
  calculateOverallAttendancePercentage,
  calculateSubjectAttendancePercentage,
  groupAttendanceBySubject,
} from "../../components/attendanceCalculator";
import CustomPieChart from "../../components/CustomPieChart";
import { StyledTableCell, StyledTableRow } from "../../components/styles";
import Popup from "../../components/Popup";
import TraineeProgressPage from "./TraineeProgressPage";
import StudentProgressPage from "../student/StudentProgressPage";

const TeacherViewStudent = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const { currentUser, userDetails, response, loading, error } = useSelector(
    (state) => state.user
  );

  const address = "Student";
  const studentID = params.id;
  const teachSubject = currentUser.teachSubject?.subName;
  const teachSubjectID = currentUser.teachSubject?._id;

  useEffect(() => {
    dispatch(getUserDetails(studentID, address));
  }, [dispatch, studentID]);

  if (response) console.log(response);
  if (error) console.log(error);

  const [sclassName, setSclassName] = useState("");
  const [studentSchool, setStudentSchool] = useState("");
  const [subjectMarks, setSubjectMarks] = useState("");
  const [subjectAttendance, setSubjectAttendance] = useState([]);

  const [openStates, setOpenStates] = useState({});
  const handleOpen = (subId) => {
    setOpenStates((prevState) => ({
      ...prevState,
      [subId]: !prevState[subId],
    }));
  };

  useEffect(() => {
    if (userDetails) {
      setSclassName(userDetails.sclassName || "");
      setStudentSchool(userDetails.school || "");
      setSubjectMarks(userDetails.examResult || "");
      setSubjectAttendance(userDetails.attendance || []);
    }
  }, [userDetails]);

  const [value, setValue] = useState("1");

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const [message, setMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const overallAttendancePercentage =
    calculateOverallAttendancePercentage(subjectAttendance);
  const overallAbsentPercentage = 100 - overallAttendancePercentage;

  const chartData = [
    { name: "Present", value: overallAttendancePercentage },
    { name: "Absent", value: overallAbsentPercentage },
  ];

  // -------- Sections ----------
  const StudentDetailsSection = () => (
    <Box>
      <Typography variant="h4" color="black" align="center" gutterBottom>
        Student Information
      </Typography>

      <Grid container spacing={5} justifyContent="center">
        <Grid item xs={12} md={6}>
          <Card
            elevation={3}
            sx={{
              p: 3,
              borderRadius: 2,
              background: "linear-gradient(135deg, #5ea5dfff 50%)",
              color: "white",
              textAlign: "center",
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Trainee Name
              </Typography>
              <Typography>{userDetails.name}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Class Name
              </Typography>
              <Typography>{sclassName.sclassName}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Class Name
              </Typography>
              <Typography>{studentSchool.schoolName}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  const AttendanceSection = () => (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button
          variant="contained"
          onClick={() =>
            navigate(
              `/Teacher/class/student/attendance/${studentID}/${teachSubjectID}`
            )
          }
        >
          Add Attendance
        </Button>
      </Box>
      <Typography variant="h6">Attendance</Typography>
      <Divider sx={{ my: 1 }} />

      {subjectAttendance &&
        Array.isArray(subjectAttendance) &&
        subjectAttendance.length > 0 && (
          <>
            {Object.entries(groupAttendanceBySubject(subjectAttendance)).map(
              ([subName, { present, allData, subId, sessions }], index) => {
                if (subName === teachSubject) {
                  const subjectAttendancePercentage =
                    calculateSubjectAttendancePercentage(present, sessions);

                  return (
                    <Table key={index}>
                      <TableHead>
                        <StyledTableRow>
                          <StyledTableCell>Course</StyledTableCell>
                          <StyledTableCell>Present</StyledTableCell>
                          <StyledTableCell>Total Sessions</StyledTableCell>
                          <StyledTableCell>
                            Attendance Percentage
                          </StyledTableCell>
                          <StyledTableCell align="center">
                            Actions
                          </StyledTableCell>
                        </StyledTableRow>
                      </TableHead>
                      <TableBody>
                        <StyledTableRow>
                          <StyledTableCell>{subName}</StyledTableCell>
                          <StyledTableCell>{present}</StyledTableCell>
                          <StyledTableCell>{sessions}</StyledTableCell>
                          <StyledTableCell>
                            {subjectAttendancePercentage}%
                          </StyledTableCell>
                          <StyledTableCell align="center">
                            <Button
                              variant="contained"
                              onClick={() => handleOpen(subId)}
                            >
                              {openStates[subId] ? (
                                <KeyboardArrowUp />
                              ) : (
                                <KeyboardArrowDown />
                              )}
                              Details
                            </Button>
                          </StyledTableCell>
                        </StyledTableRow>
                        <StyledTableRow>
                          <StyledTableCell
                            style={{ paddingBottom: 0, paddingTop: 0 }}
                            colSpan={6}
                          >
                            <Collapse
                              in={openStates[subId]}
                              timeout="auto"
                              unmountOnExit
                            >
                              <Box sx={{ margin: 1 }}>
                                <Typography variant="h6" gutterBottom>
                                  Attendance Details
                                </Typography>
                                <Table size="small">
                                  <TableHead>
                                    <StyledTableRow>
                                      <StyledTableCell>Date</StyledTableCell>
                                      <StyledTableCell align="right">
                                        Status
                                      </StyledTableCell>
                                    </StyledTableRow>
                                  </TableHead>
                                  <TableBody>
                                    {allData.map((data, index) => {
                                      const date = new Date(data.date);
                                      const dateString =
                                        date.toString() !== "Invalid Date"
                                          ? date.toISOString().substring(0, 10)
                                          : "Invalid Date";
                                      return (
                                        <StyledTableRow key={index}>
                                          <StyledTableCell>
                                            {dateString}
                                          </StyledTableCell>
                                          <StyledTableCell align="right">
                                            {data.status}
                                          </StyledTableCell>
                                        </StyledTableRow>
                                      );
                                    })}
                                  </TableBody>
                                </Table>
                              </Box>
                            </Collapse>
                          </StyledTableCell>
                        </StyledTableRow>
                      </TableBody>
                    </Table>
                  );
                } else return null;
              }
            )}
            <Typography sx={{ mt: 2 }}>
              Overall Progress Percentage:{" "}
              {overallAttendancePercentage.toFixed(2)}%
            </Typography>
            <CustomPieChart data={chartData} />
          </>
        )}
    </Box>
  );

  const ProgressSection = () => (
    <Box>
      <Typography variant="h6"> Progress</Typography>
      <Divider sx={{ my: 1 }} />
      <StudentProgressPage studentId={studentID} />
    </Box>
  );

  // -------- Main Return ----------

  return (
    <>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <Box sx={{ width: "100%", typography: "body1" }}>
          <TabContext value={value}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <TabList
                onChange={handleChange}
                sx={{
                  position: "fixed",
                  width: "100%",
                  bgcolor: "background.paper",
                  zIndex: 1,
                }}
              >
                <Tab label="Details" value="1" />
                <Tab label="Attendance" value="2" />
                <Tab label="Progress" value="3" />
              </TabList>
            </Box>
            <Container sx={{ marginTop: "3rem", marginBottom: "4rem" }}>
              <TabPanel value="1">
                <StudentDetailsSection />
              </TabPanel>
              <TabPanel value="2">
                <AttendanceSection />
              </TabPanel>
              <TabPanel value="3">
                <ProgressSection />
              </TabPanel>
            </Container>
          </TabContext>
        </Box>
      )}
      <Popup
        message={message}
        setShowPopup={setShowPopup}
        showPopup={showPopup}
      />
    </>
  );
};

export default TeacherViewStudent;
