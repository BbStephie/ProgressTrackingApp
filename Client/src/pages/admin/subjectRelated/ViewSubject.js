import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  getClassStudents,
  getSubjectDetails,
} from "../../../redux/sclassRelated/sclassHandle";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Tab,
  Container,
  Typography,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  Checkbox,
  Button,
  Chip,
  AccordionSummary,
  Accordion,
  FormControlLabel,
  AccordionDetails,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  BlueButton,
  GreenButton,
  PurpleButton,
} from "../../../components/buttonStyles";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import InsertChartIcon from "@mui/icons-material/InsertChart";
import InsertChartOutlinedIcon from "@mui/icons-material/InsertChartOutlined";
import TableChartIcon from "@mui/icons-material/TableChart";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import { ExpandMore, Delete, Edit } from "@mui/icons-material";
import StatusBadge from "../../../components/StatusBadge";
import AddSchemeModal from "../../../components/AddSchemeModal";

const ViewSubject = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const { subloading, subjectDetails, sclassStudents, getresponse, error } =
    useSelector((state) => state.sclass);

  const { classID, subjectID } = params;

  // State for delete confirmation dialog
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    schemeId: null,
    schemeTitle: "",
  });

  // State for notifications
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // State for refreshing data
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    dispatch(getSubjectDetails(subjectID, "Subject"));
    dispatch(getClassStudents(classID));
  }, [dispatch, subjectID, classID, refreshTrigger]);

  if (error) {
    console.log(error);
  }

  console.log("subjectDetails: ", subjectDetails);

  const [value, setValue] = useState("1");
  const handleChange = (event, newValue) => setValue(newValue);

  const [selectedSection, setSelectedSection] = useState("attendance");
  const handleSectionChange = (event, newSection) =>
    setSelectedSection(newSection);

  const studentColumns = [
    { id: "rollNum", label: "Roll No.", minWidth: 100 },
    { id: "name", label: "Name", minWidth: 170 },
  ];

  const studentRows = sclassStudents.map((student) => ({
    rollNum: student.rollNum,
    name: student.name,
    id: student._id,
  }));

  const [schemeItems, setSchemeItems] = useState([]);
  const [newItem, setNewItem] = useState({
    week: "",
    topic: "",
    description: "",
    deadline: "",
  });

  // Fetch scheme items whenever subjectDetails changes
  useEffect(() => {
    if (subjectDetails?.schemeOfWork) {
      setSchemeItems(subjectDetails.schemeOfWork);
    }
  }, [subjectDetails]);

  const [addModal, setAddModal] = useState(false);

  const handleMarkComplete = async (itemId) => {
    try {
      // Call backend API to mark complete
      await axios.put(`/Subject/${subjectID}/scheme/${itemId}/complete`, {
        teacherId: "YOUR_TEACHER_ID",
      });

      // Update local state
      setSchemeItems((prev) =>
        prev.map((item) =>
          item._id === itemId ? { ...item, status: "Completed" } : item
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItem = async () => {
    try {
      const res = await axios.post(`/Subject/${subjectID}/scheme`, newItem);
      setSchemeItems((prev) => [...prev, res.data]); // Add new item locally
      setNewItem({ week: "", topic: "", description: "", deadline: "" });
    } catch (err) {
      console.error(err);
    }
  };

  // Handle delete scheme confirmation
  const handleDeleteClick = (schemeId, schemeTitle) => {
    setDeleteDialog({
      open: true,
      schemeId,
      schemeTitle,
    });
  };

  // Handle delete scheme
  const handleDeleteScheme = async () => {
    try {
      const response = await axios.delete(
        `http://localhost:5000/Subject/${subjectID}/scheme/${deleteDialog.schemeId}`
      );

      if (response.status === 200) {
        // Show success notification
        setNotification({
          open: true,
          message: "Scheme of work deleted successfully!",
          severity: "success",
        });

        // Trigger data refresh
        setRefreshTrigger((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Error deleting scheme:", error);
      setNotification({
        open: true,
        message: "Error deleting scheme. Please try again.",
        severity: "error",
      });
    } finally {
      // Close dialog
      setDeleteDialog({ open: false, schemeId: null, schemeTitle: "" });
    }
  };

  // Close notification
  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const StudentsAttendanceButtonHaver = ({ row }) => (
    <>
      <BlueButton
        variant="contained"
        onClick={() => navigate("/Admin/students/student/" + row.id)}
      >
        View
      </BlueButton>
      <PurpleButton
        variant="contained"
        onClick={() =>
          navigate(`/Admin/subject/student/attendance/${row.id}/${subjectID}`)
        }
      >
        Take Attendance
      </PurpleButton>
    </>
  );

  const StudentsMarksButtonHaver = ({ row }) => (
    <>
      <BlueButton
        variant="contained"
        onClick={() => navigate("/Admin/students/student/" + row.id)}
      >
        View
      </BlueButton>
      <PurpleButton
        variant="contained"
        onClick={() =>
          navigate(`/Admin/subject/student/marks/${row.id}/${subjectID}`)
        }
      >
        Provide Marks
      </PurpleButton>
    </>
  );

  const SubjectStudentsSection = () => (
    <>
      {getresponse ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "16px",
          }}
        >
          <GreenButton
            variant="contained"
            onClick={() => navigate("/Admin/class/addstudents/" + classID)}
          >
            Add Courses
          </GreenButton>
        </Box>
      ) : (
        <>
          <Paper
            sx={{ position: "fixed", bottom: 0, left: 0, right: 0 }}
            elevation={3}
          >
            <BottomNavigation
              value={selectedSection}
              onChange={handleSectionChange}
              showLabels
            >
              <BottomNavigationAction
                label="Attendance"
                value="attendance"
                icon={
                  selectedSection === "attendance" ? (
                    <TableChartIcon />
                  ) : (
                    <TableChartOutlinedIcon />
                  )
                }
              />
              <BottomNavigationAction
                label="Marks"
                value="marks"
                icon={
                  selectedSection === "marks" ? (
                    <InsertChartIcon />
                  ) : (
                    <InsertChartOutlinedIcon />
                  )
                }
              />
            </BottomNavigation>
          </Paper>
        </>
      )}
    </>
  );

  const SubjectDetailsSection = () => {
    const numberOfStudents = sclassStudents.length;
    const completionRate = subjectDetails?.completion || 33;

    return (
      <>
        <Typography variant="h4" fontWeight="bold" align="center" gutterBottom>
          Course Overview
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card
              elevation={3}
              sx={{
                textAlign: "center",
                p: 3,
                borderRadius: 2,
                background: "linear-gradient(135deg, #5ea5dfff 50%)",
                color: "white",
                mb: 3,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  align="center"
                  gutterBottom
                >
                  📘 Subject Information
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Course Name
                </Typography>
                <Typography>{subjectDetails?.subName}</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Course Code
                </Typography>
                <Typography>{subjectDetails?.subCode}</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Sessions
                </Typography>
                <Typography>{subjectDetails?.sessions}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card
              elevation={3}
              sx={{
                textAlign: "center",
                p: 3,
                borderRadius: 2,
                background: "linear-gradient(135deg, #5ea5dfff 50%)",
                color: "white",
                mb: 3,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  align="center"
                  gutterBottom
                >
                  🏫 Class Information
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Class Name
                </Typography>
                <Typography>
                  {subjectDetails?.sclassName?.sclassName}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Number of Trainees
                </Typography>
                <Typography>{numberOfStudents}</Typography>
                <Divider sx={{ my: 1 }} />
                {subjectDetails?.teacher ? (
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                      Trainer Name
                    </Typography>
                    <Typography>{subjectDetails.teacher.name}</Typography>
                  </>
                ) : (
                  <GreenButton
                    variant="contained"
                    onClick={() =>
                      navigate(
                        "/Admin/teachers/addteacher/" + subjectDetails._id
                      )
                    }
                  >
                    Add Course Teacher
                  </GreenButton>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </>
    );
  };

  const SchemeOfWorkSection = ({ refreshData }) => {
    const schemeOfWork = subjectDetails?.schemeOfWork || [];
    const [addModal, setAddModal] = useState(false);
    const [completedItems, setCompletedItems] = useState({});

    const handleToggle = (schemeId, topicId, subTopicId = null) => {
      const key = `${schemeId}-${topicId}-${subTopicId || "main"}`;
      setCompletedItems((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    };

    const refreshSchemeData = () => {
      setRefreshTrigger((prev) => prev + 1);
    };

    return (
      <>
        {/* Add button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 3 }}>
          <Button
            variant="contained"
            color="success"
            onClick={() => setAddModal(true)}
          >
            Add Scheme
          </Button>
        </Box>

        {/* List of schemes */}
        <Grid container spacing={2}>
          {schemeOfWork.length === 0 ? (
            <Typography>No scheme of work added yet.</Typography>
          ) : (
            schemeOfWork.map((scheme) => (
              <Grid item xs={12} md={6} key={scheme._id}>
                <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                      }}
                    >
                      <Typography variant="h6" color="primary">
                        {scheme.moduleTitle}
                      </Typography>
                      <Box
                        sx={{ display: "flex", gap: 1, alignItems: "center" }}
                      >
                        {scheme.deadline && (
                          <Chip
                            label={`Deadline: ${new Date(
                              scheme.deadline
                            ).toLocaleDateString()}`}
                            color="warning"
                            size="small"
                          />
                        )}
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() =>
                            handleDeleteClick(scheme._id, scheme.moduleTitle)
                          }
                          sx={{ ml: 1 }}
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </Box>

                    {scheme.details && (
                      <Typography variant="body2" sx={{ mt: 1, mb: 1 }}>
                        📝 {scheme.details}
                      </Typography>
                    )}

                    {/* Topics */}
                    {scheme.topics.map((topic) => (
                      <Accordion key={topic._id} sx={{ mt: 1 }}>
                        <AccordionSummary
                          expandIcon={<ExpandMore />}
                          aria-controls="panel-content"
                          id="panel-header"
                        >
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <Checkbox
                              checked={topic.status === "Completed"}
                              disabled
                            />
                            <Typography
                              sx={{
                                textDecoration:
                                  topic.status === "Completed"
                                    ? "line-through"
                                    : "none",
                              }}
                            >
                              {topic.title}
                            </Typography>
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                          {topic.subTopics.length === 0 ? (
                            <Typography variant="body2" color="textSecondary">
                              No subtopics.
                            </Typography>
                          ) : (
                            topic.subTopics.map((sub) => (
                              <Box
                                key={sub._id}
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  mb: 0.5,
                                }}
                              >
                                <Checkbox
                                  checked={sub.status === "Completed"}
                                  disabled
                                />
                                <Typography
                                  sx={{
                                    textDecoration:
                                      sub.status === "Completed"
                                        ? "line-through"
                                        : "none",
                                  }}
                                >
                                  {sub.title}
                                </Typography>
                              </Box>
                            ))
                          )}
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>

        {/* Modal */}
        <AddSchemeModal
          open={addModal}
          handleClose={() => setAddModal(false)}
          subjectId={subjectDetails?._id}
          onSuccess={refreshSchemeData}
        />

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialog.open}
          onClose={() =>
            setDeleteDialog({ open: false, schemeId: null, schemeTitle: "" })
          }
          aria-labelledby="delete-dialog-title"
          aria-describedby="delete-dialog-description"
        >
          <DialogTitle id="delete-dialog-title">Confirm Delete</DialogTitle>
          <DialogContent>
            <DialogContentText id="delete-dialog-description">
              Are you sure you want to delete the scheme "
              {deleteDialog.schemeTitle}"? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() =>
                setDeleteDialog({
                  open: false,
                  schemeId: null,
                  schemeTitle: "",
                })
              }
              color="primary"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteScheme}
              color="error"
              variant="contained"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Notification Snackbar */}
        <Snackbar
          open={notification.open}
          autoHideDuration={6000}
          onClose={handleCloseNotification}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={handleCloseNotification}
            severity={notification.severity}
            sx={{ width: "100%" }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </>
    );
  };

  return (
    <>
      {subloading ? (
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
                <Tab label="Scheme of Work" value="2" />
              </TabList>
            </Box>
            <Container sx={{ marginTop: "3rem", marginBottom: "4rem" }}>
              <TabPanel value="1">
                <SubjectDetailsSection />
              </TabPanel>
              <TabPanel value="2">
                <SchemeOfWorkSection />
              </TabPanel>
            </Container>
          </TabContext>
        </Box>
      )}
    </>
  );
};

export default ViewSubject;
