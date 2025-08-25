import React, { useEffect, useState } from 'react';
import { Container, Grid, Paper, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';  // Added axios
import { calculateOverallAttendancePercentage } from '../../components/attendanceCalculator';
import CustomPieChart from '../../components/CustomPieChart';
import { getUserDetails } from '../../redux/userRelated/userHandle';
import { getSubjectList } from '../../redux/sclassRelated/sclassHandle';
import styled from 'styled-components';
import SeeNotice from '../../components/SeeNotice';
import CountUp from 'react-countup';
import Subject from '../../assets/subjects.svg';
import Assignment from '../../assets/assignment.svg';

const StudentHomePage = () => {
  const dispatch = useDispatch();

  const { userDetails, currentUser, loading, response } = useSelector(
    (state) => state.user
  );
  const { subjectsList } = useSelector((state) => state.sclass);

  const [subjectAttendance, setSubjectAttendance] = useState([]);
  const [assessmentsList, setAssessmentsList] = useState([]); // local state for assessments count

  const classID = currentUser.sclassName._id;

  useEffect(() => {
    dispatch(getUserDetails(currentUser._id, 'Student'));
    dispatch(getSubjectList(classID, 'ClassSubjects'));

    // Fetch assessments dynamically
    const fetchAssessments = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/Assessment?traineeId=${currentUser._id}`);
        if (res.data) {
          setAssessmentsList(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch assessments:', error);
      }
    };

    fetchAssessments();
  }, [dispatch, currentUser._id, classID]);

  const numberOfSubjects = subjectsList?.length || 0;
  const numberOfAssessments = assessmentsList?.length || 0; // dynamic number of assessments

  useEffect(() => {
    if (userDetails) {
      setSubjectAttendance(userDetails.attendance || []);
    }
  }, [userDetails]);

  const overallAttendancePercentage = calculateOverallAttendancePercentage(
    subjectAttendance
  );
  const overallAbsentPercentage = 100 - overallAttendancePercentage;

  const chartData = [
    { name: 'Present', value: overallAttendancePercentage },
    { name: 'Absent', value: overallAbsentPercentage },
  ];

  return (
    <>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3} lg={3}>
            <StyledPaper>
              <img src={Subject} alt="Subjects" />
              <Title>
                Total Subjects
              </Title>
              <Data start={0} end={numberOfSubjects} duration={2.5} />
            </StyledPaper>
          </Grid>
          <Grid item xs={12} md={3} lg={3}>
            <StyledPaper>
              <img src={Assignment} alt="Assignments" />
              <Title>
                Total Assessments
              </Title>
              <Data start={0} end={numberOfAssessments} duration={4} />
            </StyledPaper>
          </Grid>
          <Grid item xs={12} md={4} lg={3}>
            <ChartContainer>
              {
                response ?
                  <Typography variant="h6">No Progress Found</Typography>
                  :
                  <>
                    {loading
                      ? (
                        <Typography variant="h6">Loading...</Typography>
                      )
                      :
                      <>
                        {
                          subjectAttendance && Array.isArray(subjectAttendance) && subjectAttendance.length > 0 ? (
                            <>
                              <CustomPieChart data={chartData} />
                            </>
                          )
                            :
                            <Typography variant="h6">No Progress Found</Typography>
                        }
                      </>
                    }
                  </>
              }
            </ChartContainer>
          </Grid>
          <Grid item xs={12}>
            <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
              <SeeNotice />
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  )
}

const ChartContainer = styled.div`
  padding: 2px;
  display: flex;
  flex-direction: column;
  height: 240px;
  justify-content: center;
  align-items: center;
  text-align: center;
`;

const StyledPaper = styled(Paper)`
  padding: 16px;
  display: flex;
  flex-direction: column;
  height: 200px;
  justify-content: space-between;
  align-items: center;
  text-align: center;
`;

const Title = styled.p`
  font-size: 1.25rem;
`;

const Data = styled(CountUp)`
  font-size: calc(1.3rem + .6vw);
  color: green;
`;

export default StudentHomePage;
