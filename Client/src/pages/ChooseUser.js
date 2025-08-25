import React, { useEffect, useState } from 'react'; 
import { useNavigate } from 'react-router-dom'; // to navigate between routes
import {
  Grid, 
  Paper, 
  Box, 
  Container,
   CircularProgress, 
   Backdrop,
} from '@mui/material'; 
import { 
  AccountCircle,
  School,
  Group 
} from '@mui/icons-material'; 
import styled from 'styled-components'; 
import { useDispatch, useSelector } from 'react-redux'; 
import { loginUser } from '../redux/userRelated/userHandle'; 
import Popup from '../components/Popup'; 

// Main component: ChooseUser with visitor prop
const ChooseUser = ({ visitor }) => {
  const dispatch = useDispatch(); 
  const navigate = useNavigate(); 
  const password = "zxc"; 

  // Accessing the user state from Redux store
  const { status, currentUser, currentRole } = useSelector(state => state.user);

  // Local component state hooks
  const [loader, setLoader] = useState(false); // For managing loading spinner visibility
  const [showPopup, setShowPopup] = useState(false); // To show or hide the popup
  const [message, setMessage] = useState(""); // To set the popup message

  
  const navigateHandler = (user) => {
    if (user === "Admin") {
      // Admin login logic
      if (visitor === "guest") {
        const email = "yogendra@12"; 
        const fields = { email, password }; 
        setLoader(true); 
        dispatch(loginUser(fields, user)); 
      } else {
        navigate('/Adminlogin'); 
      }
    } 
    else if (user === "Student") {
      // Student login logic
      if (visitor === "guest") {
        const rollNum = "1"; 
        const studentName = "Dipesh Awasthi"; 
        const fields = { rollNum, studentName, password };
        setLoader(true); 
        dispatch(loginUser(fields, user)); 
      } else {
        navigate('/Studentlogin'); 
      }
    } 
    else if (user === "Teacher") {
      // Teacher login logic
      if (visitor === "guest") {
        const email = "tony@12"; 
        const fields = { email, password }; 
        setLoader(true); 
        dispatch(loginUser(fields, user)); 
      } else {
        navigate('/Teacherlogin'); 
      }
    }
  };

  
  useEffect(() => {
    if (status === 'success' || currentUser !== null) {
      // Redirect user to their respective dashboard based on role
      if (currentRole === 'Admin') {
        navigate('/Admin/dashboard');
      } else if (currentRole === 'Student') {
        navigate('/Student/dashboard');
      } else if (currentRole === 'Teacher') {
        navigate('/Teacher/dashboard');
      }
    } else if (status === 'error') {
      // Handle error case by showing error message and stopping the loader
      setLoader(false);
      setMessage("Network Error");
      setShowPopup(true);
    }
  }, [status, currentRole, navigate, currentUser]); 

  
  return (
    <StyledContainer>
      <div>
        <Container>
          <Grid container spacing={2} justifyContent="center">
            {/* Admin login box */}
            <Grid item xs={12} sm={6} md={4}>
              <div onClick={() => navigateHandler("Admin")}>
                <StyledPaper elevation={3}>
                  <Box mb={2}>
                    <AccountCircle fontSize="large" /> {/* Icon for admin */}
                  </Box>
                  <StyledTypography>
                    Supervisor
                  </StyledTypography>
                  Login as a supervisor to access the dashboard to manage app data.
                </StyledPaper>
              </div>
            </Grid>
            {/* Student login box */}
            <Grid item xs={12} sm={6} md={4}>
              <StyledPaper elevation={3}>
                <div onClick={() => navigateHandler("Student")}>
                  <Box mb={2}>
                    <School fontSize="large" /> {/* Icon for student */}
                  </Box>
                  <StyledTypography>
                    Trainee
                  </StyledTypography>
                  Login as a trainee to explore course materials and assessments.
                </div>
              </StyledPaper>
            </Grid>
            {/* Teacher login box */}
            <Grid item xs={12} sm={6} md={4}>
              <StyledPaper elevation={3}>
                <div onClick={() => navigateHandler("Teacher")}>
                  <Box mb={2}>
                    <Group fontSize="large" /> {/* Icon for teacher */}
                  </Box>
                  <StyledTypography>
                    Trainer
                  </StyledTypography>
                  Login as a trainer to create  assessments, and track student progress.
                </div>
              </StyledPaper>
            </Grid>
          </Grid>
        </Container>
      </div>
     
    </StyledContainer>
  );
};

export default ChooseUser;

/* choose full page styling */
const StyledContainer = styled.div`
  background: linear-gradient(to bottom, #411d70, #19118b);
  height: 120vh;
  display: flex;
  justify-content: center;
  padding: 2rem;
`;

/* Box on choose page styling */
const StyledPaper = styled(Paper)`
  padding: 20px;
  text-align: center;
  background-color: #1f1f38;
  color:rgba(255, 255, 255, 0.6);
  cursor:pointer;

/* Box on choose page styling onclick*/
 
&:hover {
    background-color: #2c2c6c;
    color:white;
  }
`;

/* Box on choose page styling space between elements */
const StyledTypography = styled.h2`
  margin-bottom: 10px;
`;