import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getClassStudents, getSubjectDetails } from '../../../redux/sclassRelated/sclassHandle';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Tab, Container, Typography, BottomNavigation, BottomNavigationAction,
  Paper, Grid, Card, CardContent, Divider, LinearProgress,
  Badge
} from '@mui/material';
import { BlueButton, GreenButton, PurpleButton } from '../../../components/buttonStyles';
import TableTemplate from '../../../components/TableTemplate';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';

import InsertChartIcon from '@mui/icons-material/InsertChart';
import InsertChartOutlinedIcon from '@mui/icons-material/InsertChartOutlined';
import TableChartIcon from '@mui/icons-material/TableChart';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import AddWeekTask from '../../../components/AddWeekTask';
import StatusBadge from '../../../components/StatusBadge';


const ViewSubject = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const { subloading, subjectDetails, sclassStudents, getresponse, error } = useSelector((state) => state.sclass);

  const { classID, subjectID } = params;

  useEffect(() => {
    dispatch(getSubjectDetails(subjectID, "Subject"));
    dispatch(getClassStudents(classID));
  }, [dispatch, subjectID, classID]);

  if (error) {
    console.log(error);
  }

  const [value, setValue] = useState('1');
  const handleChange = (event, newValue) => setValue(newValue);

  const [selectedSection, setSelectedSection] = useState('attendance');
  const handleSectionChange = (event, newSection) => setSelectedSection(newSection);

  const studentColumns = [
    { id: 'rollNum', label: 'Roll No.', minWidth: 100 },
    { id: 'name', label: 'Name', minWidth: 170 },
  ];

  const studentRows = sclassStudents.map((student) => ({
    rollNum: student.rollNum,
    name: student.name,
    id: student._id,
  }));

const [schemeItems, setSchemeItems] = useState([]);
const [newItem, setNewItem] = useState({ week: "", topic: "", description: "", deadline: "" });

// Fetch scheme items whenever subjectDetails changes
useEffect(() => {
  if (subjectDetails?.schemeOfWork) {
    setSchemeItems(subjectDetails.schemeOfWork);
  }
}, [subjectDetails]);

const handleMarkComplete = async (itemId) => {
  try {
    // Call backend API to mark complete
    await axios.put(`/Subject/${subjectID}/scheme/${itemId}/complete`, { teacherId: "YOUR_TEACHER_ID" });
    
    // Update local state
    setSchemeItems(prev =>
      prev.map(item =>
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
    setSchemeItems(prev => [...prev, res.data]); // Add new item locally
    setNewItem({ week: "", topic: "", description: "", deadline: "" });
  } catch (err) {
    console.error(err);
  }
};

  const StudentsAttendanceButtonHaver = ({ row }) => (
    <>
      <BlueButton variant="contained" onClick={() => navigate("/Admin/students/student/" + row.id)}>
        View
      </BlueButton>
      <PurpleButton variant="contained" onClick={() => navigate(`/Admin/subject/student/attendance/${row.id}/${subjectID}`)}>
        Take Attendance
      </PurpleButton>
    </>
  );

  const StudentsMarksButtonHaver = ({ row }) => (
    <>
      <BlueButton variant="contained" onClick={() => navigate("/Admin/students/student/" + row.id)}>
        View
      </BlueButton>
      <PurpleButton variant="contained" onClick={() => navigate(`/Admin/subject/student/marks/${row.id}/${subjectID}`)}>
        Provide Marks
      </PurpleButton>
    </>
  );

  const SubjectStudentsSection = () => (
    <>
      {getresponse ? (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
          <GreenButton variant="contained" onClick={() => navigate("/Admin/class/addstudents/" + classID)}>
            Add Courses
          </GreenButton>
        </Box>
      ) : (
        <>
         

          <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }} elevation={3}>
            <BottomNavigation value={selectedSection} onChange={handleSectionChange} showLabels>
              <BottomNavigationAction
                label="Attendance"
                value="attendance"
                icon={selectedSection === 'attendance' ? <TableChartIcon /> : <TableChartOutlinedIcon />}
              />
              <BottomNavigationAction
                label="Marks"
                value="marks"
                icon={selectedSection === 'marks' ? <InsertChartIcon /> : <InsertChartOutlinedIcon />}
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
        <Typography variant="h4" align="center" gutterBottom>
          Course Overview
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6">Course Name</Typography>
                <Typography>{subjectDetails?.subName}</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6">Course Code</Typography>
                <Typography>{subjectDetails?.subCode}</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6">Sessions</Typography>
                <Typography>{subjectDetails?.sessions}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6">Class Name</Typography>
                <Typography>{subjectDetails?.sclassName?.sclassName}</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="h6">Number of Trainees</Typography>
                <Typography>{numberOfStudents}</Typography>
                <Divider sx={{ my: 1 }} />
                {subjectDetails?.teacher ? (
                  <>
                    <Typography variant="h6">Trainer Name</Typography>
                    <Typography>{subjectDetails.teacher.name}</Typography>
                  </>
                ) : (
                  <GreenButton variant="contained" onClick={() => navigate("/Admin/teachers/addteacher/" + subjectDetails._id)}>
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

  const SchemeOfWorkSection = () => {
  const schemeOfWork = subjectDetails?.schemeOfWork || []; // Assuming it's an array
  const [addModal, setAddModal] = useState(false);

  return (
    <>
      <button onClick={() => setAddModal(true)} className='p-3 bg-blue-800 rounded-xl w-1/6 mb-7 text-white'>Add</button>
      {schemeOfWork.length === 0 ? (
        <Typography>No scheme of work available.</Typography>
      ) : (
        <Grid container spacing={2}>
          {schemeOfWork.map((item, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6">{item.topic}</Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography>{item.description}</Typography>
                  {item.date && <Typography variant="caption">Date: {item.date}</Typography>}
                  <StatusBadge status={item?.status}  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      <AddWeekTask open={addModal} subjectId={subjectID} handleClose={() => setAddModal(false)} />
    </>
  );
};

  return (
    <>
      {subloading ? (
        <div>Loading...</div>
      ) : (
        <Box sx={{ width: '100%', typography: 'body1' }}>
          <TabContext value={value}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <TabList onChange={handleChange} sx={{ position: 'fixed', width: '100%', bgcolor: 'background.paper', zIndex: 1 }}>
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
