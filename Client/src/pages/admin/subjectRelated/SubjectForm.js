import React, { useEffect, useState } from "react";
import {
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  CircularProgress,
  MenuItem,
  FormControl,
  Select,
  InputLabel,
  Card,
  CardContent,
  IconButton,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addStuff } from "../../../redux/userRelated/userHandle";
import { underControl } from "../../../redux/userRelated/userSlice";
import Popup from "../../../components/Popup";
import axios from "axios";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import SaveIcon from "@mui/icons-material/Save";

const SubjectForm = () => {
  const [subjects, setSubjects] = useState([
    { subName: "", subCode: "", sessions: "", teacher: "" },
  ]);
  const [teachers, setTeachers] = useState([]);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const params = useParams();

  const userState = useSelector((state) => state.user);
  const { status, currentUser, response, error } = userState;

  const sclassName = params.id;
  const adminID = currentUser._id;
  const address = "Subject";

  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");
  const [loader, setLoader] = useState(false);

  // Fetch teachers
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await axios.get("http://localhost:5000/Teachers/all");
        setTeachers(res.data);
      } catch (error) {
        console.error("Error fetching teachers:", error);
      }
    };

    fetchTeachers();
  }, []);

  const handleChange = (index, field) => (event) => {
    const newSubjects = [...subjects];
    newSubjects[index][field] = event.target.value;
    setSubjects(newSubjects);
  };

  const handleAddSubject = () => {
    setSubjects([
      ...subjects,
      { subName: "", subCode: "", sessions: "", teacher: "" },
    ]);
  };

  const handleRemoveSubject = (index) => () => {
    const newSubjects = [...subjects];
    newSubjects.splice(index, 1);
    setSubjects(newSubjects);
  };

  const fields = {
    sclassName,
    subjects: subjects.map((subject) => ({
      subName: subject.subName,
      subCode: subject.subCode,
      sessions: subject.sessions,
      teacher: subject.teacher || null,
    })),
    adminID,
  };

  const submitHandler = (event) => {
    event.preventDefault();
    setLoader(true);
    dispatch(addStuff(fields, address));
  };

  useEffect(() => {
    if (status === "added") {
      navigate("/Admin/subjects");
      dispatch(underControl());
      setLoader(false);
    } else if (status === "failed") {
      setMessage(response);
      setShowPopup(true);
      setLoader(false);
    } else if (status === "error") {
      setMessage("Network Error");
      setShowPopup(true);
      setLoader(false);
    }
  }, [status, navigate, error, response, dispatch]);

  return (
    <Box sx={{ maxWidth: "900px", mx: "auto", mt: 5 }}>
      <Card sx={{ p: 3, borderRadius: "16px", boxShadow: 4 }}>
        <CardContent>
          <Typography
            variant="h4"
            align="center"
            gutterBottom
            sx={{ fontWeight: "bold" }}
          >
            Add Courses
          </Typography>
          <Typography
            variant="subtitle1"
            align="center"
            sx={{ mb: 3, color: "text.secondary" }}
          >
            Fill in the details below to add courses and assign teachers.
          </Typography>

          <form onSubmit={submitHandler}>
            <Grid container spacing={3}>
              {subjects.map((subject, index) => (
                <Grid item xs={12} key={index}>
                  <Card
                    sx={{
                      p: 2,
                      borderRadius: "12px",
                      boxShadow: 2,
                      mb: 2,
                      backgroundColor: "#f9fafc",
                    }}
                  >
                    <Typography
                      variant="h6"
                      gutterBottom
                      sx={{ fontWeight: "600" }}
                    >
                      Course {index + 1}
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Course Name"
                          variant="outlined"
                          value={subject.subName}
                          onChange={handleChange(index, "subName")}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Course Code"
                          variant="outlined"
                          value={subject.subCode}
                          onChange={handleChange(index, "subCode")}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Sessions"
                          type="number"
                          inputProps={{ min: 0 }}
                          variant="outlined"
                          value={subject.sessions}
                          onChange={handleChange(index, "sessions")}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Select Teacher (optional)</InputLabel>
                          <Select
                            value={subject.teacher}
                            onChange={handleChange(index, "teacher")}
                          >
                            <MenuItem value="">None</MenuItem>
                            {teachers.map((teacher) => (
                              <MenuItem key={teacher._id} value={teacher._id}>
                                {teacher.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12}>
                        {index === 0 ? (
                          <Button
                            variant="outlined"
                            startIcon={<AddCircleOutlineIcon />}
                            onClick={handleAddSubject}
                          >
                            Add Another Course
                          </Button>
                        ) : (
                          <Button
                            variant="outlined"
                            color="error"
                            startIcon={<RemoveCircleOutlineIcon />}
                            onClick={handleRemoveSubject(index)}
                          >
                            Remove Course
                          </Button>
                        )}
                      </Grid>
                    </Grid>
                  </Card>
                </Grid>
              ))}

              {/* Submit Button */}
              <Grid item xs={12}>
                <Box display="flex" justifyContent="center" mt={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    type="submit"
                    startIcon={<SaveIcon />}
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: "12px",
                      fontSize: "16px",
                    }}
                    disabled={loader}
                  >
                    {loader ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      "Add Course"
                    )}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Popup
        message={message}
        setShowPopup={setShowPopup}
        showPopup={showPopup}
      />
    </Box>
  );
};

export default SubjectForm;
