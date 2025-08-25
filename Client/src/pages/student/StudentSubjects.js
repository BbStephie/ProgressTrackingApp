import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSubjectList } from '../../redux/sclassRelated/sclassHandle';
import {
  BottomNavigation,
  BottomNavigationAction,
  Container,
  Paper,
  Table,
  TableBody,
  TableHead,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { getUserDetails } from '../../redux/userRelated/userHandle';
import CustomBarChart from '../../components/CustomBarChart';

import InsertChartIcon from '@mui/icons-material/InsertChart';
import InsertChartOutlinedIcon from '@mui/icons-material/InsertChartOutlined';
import TableChartIcon from '@mui/icons-material/TableChart';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import { StyledTableCell, StyledTableRow } from '../../components/styles';

const StudentSubjects = () => {
  const dispatch = useDispatch();
  const { subjectsList, sclassDetails } = useSelector((state) => state.sclass);
  const { userDetails, currentUser, loading, response, error } = useSelector(
    (state) => state.user
  );

  const [subjectMarks, setSubjectMarks] = useState([]);
  const [selectedSection, setSelectedSection] = useState('table');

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

  const renderTableSection = () => (
    <Box sx={{ maxWidth: 720, mx: 'auto', my: 4 }}>
      <Typography
        variant="h4"
        align="center"
        gutterBottom
        sx={{ fontWeight: '700', color: '#1565c0', mb: 3 }}
      >
        Course Marks
      </Typography>
      <Table
        sx={{
          bgcolor: '#fff',
          borderRadius: 2,
          boxShadow: '0 4px 16px rgba(21, 101, 192, 0.1)',
        }}
      >
        <TableHead>
          <StyledTableRow sx={{ bgcolor: '#1565c0' }}>
            <StyledTableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
              Course
            </StyledTableCell>
            <StyledTableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
              Marks
            </StyledTableCell>
          </StyledTableRow>
        </TableHead>
        <TableBody>
          {subjectMarks.length > 0 ? (
            subjectMarks.map((result, index) => {
              if (!result.subName || result.marksObtained == null) return null;
              return (
                <StyledTableRow
                  key={index}
                  sx={{
                    '&:nth-of-type(even)': { bgcolor: '#f3f6fb' },
                    transition: 'background-color 0.3s ease',
                    '&:hover': { bgcolor: '#e3f2fd' },
                  }}
                >
                  <StyledTableCell sx={{ fontWeight: 600 }}>
                    {result.subName.subName}
                  </StyledTableCell>
                  <StyledTableCell sx={{ fontWeight: 600 }}>
                    {result.marksObtained}
                  </StyledTableCell>
                </StyledTableRow>
              );
            })
          ) : (
            <StyledTableRow>
              <StyledTableCell colSpan={2} align="center">
                No marks found
              </StyledTableCell>
            </StyledTableRow>
          )}
        </TableBody>
      </Table>

      {/* Courses and Teachers Table */}
      <Box sx={{ mt: 6 }}>
        <Typography
          variant="h5"
          align="center"
          gutterBottom
          sx={{ fontWeight: '700', color: '#1976d2', mb: 2 }}
        >
          Your Courses and Teachers
        </Typography>
        <Table
          sx={{
            bgcolor: '#fff',
            borderRadius: 2,
            boxShadow: '0 4px 16px rgba(21, 101, 192, 0.1)',
          }}
        >
          <TableHead>
            <StyledTableRow sx={{ bgcolor: '#1565c0' }}>
              <StyledTableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                Course
              </StyledTableCell>
              <StyledTableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                Teacher
              </StyledTableCell>
            </StyledTableRow>
          </TableHead>
          <TableBody>
            {subjectsList && subjectsList.length > 0 ? (
              subjectsList.map((subject, index) => (
                <StyledTableRow
                  key={index}
                  sx={{
                    '&:nth-of-type(even)': { bgcolor: '#f3f6fb' },
                    transition: 'background-color 0.3s ease',
                    '&:hover': { bgcolor: '#e3f2fd' },
                  }}
                >
                  <StyledTableCell sx={{ fontWeight: 600 }}>{subject.subName}</StyledTableCell>
                  <StyledTableCell sx={{ fontWeight: 600 }}>
                    {subject.teacher
                      ? `${subject.teacher.name} (${subject.teacher.email || 'No email'})`
                      : 'No assigned teacher'}
                  </StyledTableCell>
                </StyledTableRow>
              ))
            ) : (
              <StyledTableRow>
                <StyledTableCell colSpan={2} align="center">
                  No courses found
                </StyledTableCell>
              </StyledTableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );

  const renderChartSection = () => (
    <Box sx={{ maxWidth: 720, mx: 'auto', my: 4 }}>
      <CustomBarChart chartData={subjectMarks} dataKey="marksObtained" />
    </Box>
  );

  const renderClassDetailsSection = () => (
    <Container sx={{ py: 6, textAlign: 'center' }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: '700', color: '#1976d2', mb: 3 }}>
        Class Details
      </Typography>
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
        You are currently in Class{' '}
        <Box component="span" sx={{ color: '#1565c0' }}>
          {sclassDetails && sclassDetails.sclassName}
        </Box>
      </Typography>
      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
        And these are the courses:
      </Typography>
      {subjectsList &&
        subjectsList.map((subject, index) => (
          <Typography
            variant="subtitle1"
            key={index}
            sx={{
              mb: 1,
              fontWeight: 500,
              color: '#424242',
              borderBottom: '1px solid #e0e0e0',
              pb: 1,
              maxWidth: 300,
              mx: 'auto',
            }}
          >
            {subject.subName} ({subject.subCode})
          </Typography>
        ))}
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
          }}
        >
          <CircularProgress color="primary" size={60} />
        </Box>
      ) : (
        <Box sx={{ pb: 7 }}>
          {subjectMarks && Array.isArray(subjectMarks) && subjectMarks.length > 0 ? (
            <>
              {selectedSection === 'table' && renderTableSection()}
              {selectedSection === 'chart' && renderChartSection()}

              <Paper
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                  zIndex: 1300,
                }}
                elevation={6}
              >
                <BottomNavigation
                  value={selectedSection}
                  onChange={handleSectionChange}
                  showLabels
                  sx={{
                    bgcolor: '#f5f5f5',
                    px: 2,
                    py: 1,
                    borderTopLeftRadius: 8,
                    borderTopRightRadius: 8,
                  }}
                >
                  <BottomNavigationAction
                    label="Table"
                    value="table"
                    icon={
                      selectedSection === 'table' ? (
                        <TableChartIcon color="primary" />
                      ) : (
                        <TableChartOutlinedIcon />
                      )
                    }
                    sx={{ fontWeight: selectedSection === 'table' ? 700 : 400 }}
                  />
                  <BottomNavigationAction
                    label="Chart"
                    value="chart"
                    icon={
                      selectedSection === 'chart' ? (
                        <InsertChartIcon color="primary" />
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
