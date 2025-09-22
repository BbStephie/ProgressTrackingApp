import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSubjectList } from '../../redux/sclassRelated/sclassHandle';
import {
  BottomNavigation,
  BottomNavigationAction,
  Container,
  Paper,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Grid,
  Chip,
  Avatar,
  Divider,
  LinearProgress,
} from '@mui/material';
import { getUserDetails } from '../../redux/userRelated/userHandle';
import CustomBarChart from '../../components/CustomBarChart';

import InsertChartIcon from '@mui/icons-material/InsertChart';
import InsertChartOutlinedIcon from '@mui/icons-material/InsertChartOutlined';
import TableChartIcon from '@mui/icons-material/TableChart';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import GradeIcon from '@mui/icons-material/Grade';
import BookIcon from '@mui/icons-material/Book';

const StudentSubjects = () => {
  const dispatch = useDispatch();
  const { subjectsList, sclassDetails } = useSelector((state) => state.sclass);
  const { userDetails, currentUser, loading, response, error } = useSelector(
    (state) => state.user
  );

  const [subjectMarks, setSubjectMarks] = useState([]);
  const [selectedSection, setSelectedSection] = useState('cards');

  useEffect(() => {
    if (currentUser?._id) {
      dispatch(getUserDetails(currentUser._id, 'Student'));
    }
  }, [dispatch, currentUser]);

  useEffect(() => {
    if (userDetails) {
      setSubjectMarks(userDetails.examResult || []);
    }
  }, [userDetails]);

  useEffect(() => {
    if (
      Array.isArray(subjectMarks) &&
      subjectMarks.length === 0 &&
      currentUser?.sclassName?._id
    ) {
      dispatch(getSubjectList(currentUser.sclassName._id, 'ClassSubjects'));
    }
  }, [subjectMarks, dispatch, currentUser]);

  const handleSectionChange = (event, newSection) => {
    setSelectedSection(newSection);
  };

  const getGradeColor = (marks) => {
    if (marks >= 90) return '#4caf50';
    if (marks >= 80) return '#8bc34a';
    if (marks >= 70) return '#ffc107';
    if (marks >= 60) return '#ff9800';
    return '#f44336';
  };

  const getGrade = (marks) => {
    if (marks >= 90) return 'A+';
    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B+';
    if (marks >= 60) return 'B';
    if (marks >= 50) return 'C';
    return 'F';
  };

  const renderCardsSection = () => (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header Section */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            backgroundClip: 'text',
            textFillColor: 'transparent',
            mb: 2,
          }}
        >
          My Academic Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Track your progress and explore your courses
        </Typography>
        
        {/* Class Info Card */}
        <Card
          sx={{
            maxWidth: 600,
            mx: 'auto',
            mb: 4,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
          }}
        >
          <CardContent sx={{ py: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <SchoolIcon sx={{ fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Class {sclassDetails?.sclassName}
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
              {subjectsList?.length || 0} Courses Enrolled
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Course Marks Section */}
      {subjectMarks && subjectMarks.length > 0 && (
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: 700, color: '#2c3e50', mb: 4, textAlign: 'center' }}
          >
            📊 Course Performance
          </Typography>
          <Grid container spacing={3}>
            {subjectMarks.map((result, index) => {
              if (!result.subName || result.marksObtained == null) return null;
              const marks = result.marksObtained;
              const percentage = (marks / 100) * 100; // Assuming out of 100
              
              return (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
                      },
                      overflow: 'visible',
                      position: 'relative',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -10,
                        right: -10,
                        bgcolor: getGradeColor(marks),
                        borderRadius: '50%',
                        width: 60,
                        height: 60,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                      }}
                    >
                      <Typography variant="h6" color="white" fontWeight="bold">
                        {getGrade(marks)}
                      </Typography>
                    </Box>
                    <CardContent sx={{ pt: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'primary.main',
                            mr: 2,
                            width: 40,
                            height: 40,
                          }}
                        >
                          <BookIcon />
                        </Avatar>
                        <Typography variant="h6" fontWeight="600">
                          {result.subName.subName}
                        </Typography>
                      </Box>
                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 800,
                          color: getGradeColor(marks),
                          mb: 1,
                        }}
                      >
                        {marks}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(percentage, 100)}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: getGradeColor(marks),
                            borderRadius: 4,
                          },
                        }}
                      />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {percentage.toFixed(0)}% Score
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Courses and Teachers Section */}
      <Box>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700, color: '#2c3e50', mb: 4, textAlign: 'center' }}
        >
          📚 My Courses & Instructors
        </Typography>
        <Grid container spacing={3}>
          {subjectsList && subjectsList.length > 0 ? (
            subjectsList.map((subject, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${
                      ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a'][index % 5]
                    } 0%, ${
                      ['#764ba2', '#f093fb', '#00f2fe', '#40e0d0', '#c471ed'][index % 5]
                    } 100%)`,
                    color: 'white',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <Avatar
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.2)',
                          mr: 2,
                          width: 48,
                          height: 48,
                        }}
                      >
                        <BookIcon sx={{ color: 'white' }} />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="700">
                          {subject.subName}
                        </Typography>
                        <Chip
                          label={subject.subCode || 'N/A'}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            color: 'white',
                            fontWeight: 600,
                          }}
                        />
                      </Box>
                    </Box>
                    <Divider sx={{ bgcolor: 'rgba(255,255,255,0.3)', mb: 2 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.2)',
                          mr: 2,
                          width: 36,
                          height: 36,
                        }}
                      >
                        <PersonIcon sx={{ color: 'white', fontSize: 20 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8, fontSize: '0.75rem' }}>
                          Instructor
                        </Typography>
                        <Typography variant="body1" fontWeight="600">
                          {subject.teacher?.name || 'Not Assigned'}
                        </Typography>
                        {subject.teacher?.email && (
                          <Typography variant="body2" sx={{ opacity: 0.7, fontSize: '0.7rem' }}>
                            {subject.teacher.email}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Card sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
                <BookIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No courses found
                </Typography>
              </Card>
            </Grid>
          )}
        </Grid>
      </Box>
    </Container>
  );

  const renderChartSection = () => (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          color: '#2c3e50',
          mb: 4,
          textAlign: 'center',
        }}
      >
        📈 Performance Analytics
      </Typography>
      <Card
        sx={{
          borderRadius: 3,
          boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
          p: 3,
        }}
      >
        <CustomBarChart chartData={subjectMarks} dataKey="marksObtained" />
      </Card>
    </Container>
  );

  //class section
  const renderClassDetailsSection = () => (
    <Container maxWidth="md" sx={{ py: 6, textAlign: 'center' }}>
      <Card
        sx={{
          p: 6,
          borderRadius: 4,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          boxShadow: '0 20px 40px rgba(102, 126, 234, 0.3)',
        }}
      >
        <SchoolIcon sx={{ fontSize: 80, mb: 3, opacity: 0.9 }} />
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
          Welcome to Class {sclassDetails?.sclassName}
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9, mb: 4 }}>
           Here are your enrolled courses:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
          {subjectsList &&
            subjectsList.map((subject, index) => (
              <Chip
                key={index}
                label={`${subject.subName} (${subject.subCode})`}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '1rem',
                  py: 1,
                  px: 2,
                  height: 'auto',
                }}
                icon={<BookIcon sx={{ color: 'white !important' }} />}
              />
            ))}
        </Box>
      </Card>
    </Container>
  );

  return (
    <>
      {loading ? (
        <Box
          sx={{
            display: 'flex',
            height: '60vh',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <CircularProgress color="primary" size={60} />
          <Typography variant="h6" color="text.secondary">
            Loading your courses...
          </Typography>
        </Box>
      ) : (
        <Box sx={{ pb: 7, minHeight: '100vh', bgcolor: '#fafafa' }}>
          {subjectMarks && Array.isArray(subjectMarks) && subjectMarks.length > 0 ? (
            <>
              {selectedSection === 'cards' && renderCardsSection()}
              {selectedSection === 'chart' && renderChartSection()}

              <Paper
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  boxShadow: '0 -8px 25px rgba(0,0,0,0.15)',
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  zIndex: 1300,
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                }}
                elevation={12}
              >
                <BottomNavigation
                  value={selectedSection}
                  onChange={handleSectionChange}
                  showLabels
                  sx={{
                    borderTopLeftRadius: 16,
                    borderTopRightRadius: 16,
                    px: 2,
                    py: 1,
                    '& .MuiBottomNavigationAction-root': {
                      borderRadius: 2,
                      mx: 1,
                      transition: 'all 0.3s ease',
                    },
                    '& .Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'white !important',
                      '& .MuiBottomNavigationAction-label': {
                        color: 'white !important',
                      },
                    },
                  }}
                >
                  <BottomNavigationAction
                    label="Dashboard"
                    value="cards"
                    icon={
                      selectedSection === 'cards' ? (
                        <TableChartIcon />
                      ) : (
                        <TableChartOutlinedIcon />
                      )
                    }
                    sx={{ fontWeight: selectedSection === 'cards' ? 700 : 400 }}
                  />
                  <BottomNavigationAction
                    label="Analytics"
                    value="chart"
                    icon={
                      selectedSection === 'chart' ? (
                        <InsertChartIcon />
                      ) : (
                        <InsertChartOutlinedIcon />
                      )
                    }
                    sx={{ fontWeight: selectedSection === 'chart' ? 700 : 400 }}
                  />
                </BottomNavigation>
              </Paper>
            </>
          ) : (
            renderClassDetailsSection()
          )}
        </Box>
      )}
    </>
  );
};

export default StudentSubjects;