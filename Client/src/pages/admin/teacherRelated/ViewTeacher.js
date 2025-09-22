import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getUserDetails } from "../../../redux/userRelated/userHandle";
import { useNavigate, useParams } from "react-router-dom";
import { getSubjectList } from "../../../redux/sclassRelated/sclassHandle";
import {
  Box,
  Typography,
  CardContent,
  Card,
  Grid,
  Tab,
  Divider,
  Container,
} from "@mui/material";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import Popup from "../../../components/Popup";
import TeacherProgressPage from "../../teacher/TeacherProgressPage"; // <-- create this component

const ViewTeacher = () => {
  const [showTab, setShowTab] = useState(false);
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();

  const { userDetails, response, loading, error } = useSelector(
    (state) => state.user
  );

  const teacherID = params.id;
  const address = "Teacher";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [subjectsHandled, setSubjectsHandled] = useState([]);

  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");

  const [value, setValue] = useState("1");

  useEffect(() => {
    dispatch(getUserDetails(teacherID, address));
  }, [dispatch, teacherID]);

  useEffect(() => {
    if (userDetails && userDetails.assignedClasses) {
      setAssignedClasses(userDetails.assignedClasses);
      dispatch(
        getSubjectList(userDetails.assignedClasses._id, "ClassSubjects")
      );
    }
  }, [dispatch, userDetails]);

  useEffect(() => {
    if (userDetails) {
      setName(userDetails.name || "");
      setEmail(userDetails.email || "");
      setSubjectsHandled(userDetails.subjectsHandled || []);
    }
  }, [userDetails]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const deleteHandler = () => {
    setMessage("Sorry, the delete function has been disabled for now.");
    setShowPopup(true);
    // Uncomment below when delete is allowed
    // dispatch(deleteUser(teacherID, address)).then(() => navigate(-1));
  };

  const TeacherDetailsSection = () => (
    <>
      <Typography variant="h4" color="black" align="center" gutterBottom>
        Teacher Overview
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
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Teacher Information
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Name
              </Typography>
              <Typography>{name}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Email
              </Typography>
              <Typography>{email}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Classes Assigned
              </Typography>
              <Typography>
                {assignedClasses.map((cls) => cls.sclassName).join(", ")}
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Subjects Handled
              </Typography>
              <Typography>
                {subjectsHandled.map((sub) => sub.subjectName).join(", ")}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );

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
                <Tab label="Progress" value="2" />
              </TabList>
            </Box>
            <Container sx={{ marginTop: "3rem", marginBottom: "4rem" }}>
              <TabPanel value="1">
                <TeacherDetailsSection />
              </TabPanel>
              <TabPanel value="2">
                <TeacherProgressPage teacherId={teacherID} />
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

export default ViewTeacher;
