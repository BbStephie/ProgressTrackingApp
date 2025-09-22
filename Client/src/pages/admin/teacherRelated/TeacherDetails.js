import React, { useEffect } from "react";
import { getTeacherDetails } from "../../../redux/teacherRelated/teacherHandle";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Divider,
  CardContent,
  Card,
  Button,
  Grid,
  Box,
  Typography,
} from "@mui/material";


const TeacherDetails = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const { loading, teacherDetails, error } = useSelector(
    (state) => state.teacher
  );

  const teacherID = params.id;

  useEffect(() => {
    dispatch(getTeacherDetails(teacherID));
  }, [dispatch, teacherID]);

  if (error) {
    console.log(error);
  }

  const isSubjectNamePresent = teacherDetails?.teachSubject?.subName;

  const handleAddSubject = () => {
    navigate(
      `/Admin/teachers/choosesubject/${teacherDetails?.teachSclass?._id}/${teacherDetails?._id}`
    );
  };

  return (
    <>
      <Typography variant="h4" color="black" align="center" gutterBottom>
        Trainer Information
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
                Trainer Name
              </Typography>
              <Typography>{teacherDetails?.name}</Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Class Name
              </Typography>
              <Typography>{teacherDetails?.teachSclass?.sclassName}</Typography>
              <Divider sx={{ my: 1 }} />
              {isSubjectNamePresent ? (
                <>
                  <Typography variant="h6" gutterBottom>
                    Course Name
                  </Typography>
                  <Typography>
                    {teacherDetails?.teachSubject?.subName}
                  </Typography>
                   <Divider sx={{ my: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Course Sessions
                  </Typography>
                  <Typography>
                    {teacherDetails?.teachSubject?.sessions}
                  </Typography>
                <Divider sx={{ my: 1 }} />
                </>
              ) : (
                <Button variant="contained" onClick={handleAddSubject}>
                  Add Course
                </Button>
              )}
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Course Name
              </Typography>
              <Typography>{teacherDetails?.teachSubject?.subName}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
};


export default TeacherDetails;
