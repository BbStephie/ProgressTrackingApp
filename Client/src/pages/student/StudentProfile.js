import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Avatar,
  Container,
  Paper,
  TextField,
  Button,
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser } from '../../redux/userRelated/userHandle'; // Make sure you have this action

const StudentProfile = () => {
  const dispatch = useDispatch();
  const { currentUser, loading, error, response } = useSelector((state) => state.user);

  const sclassName = currentUser?.sclassName;
  const studentSchool = currentUser?.school;

  // Local state for edit mode
  const [isEditing, setIsEditing] = useState(false);

  // Local editable fields
  const [name, setName] = useState(currentUser?.name || '');
  const [rollNum, setRollNum] = useState(currentUser?.rollNum || '');
  const [className, setClassName] = useState(sclassName?.sclassName || '');
  const [schoolName, setSchoolName] = useState(studentSchool?.schoolName || '');

  // Update local state if currentUser changes (e.g. after update)
  useEffect(() => {
    setName(currentUser?.name || '');
    setRollNum(currentUser?.rollNum || '');
    setClassName(sclassName?.sclassName || '');
    setSchoolName(studentSchool?.schoolName || '');
  }, [currentUser, sclassName, studentSchool]);

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    // Prepare the fields to update (adjust as needed)
    const updatedFields = {
      name,
      rollNum,
      // Normally you'd update sclassName and school by ID, not name. Adjust accordingly.
      sclassName: className,
      schoolName: schoolName,
    };

    // Dispatch updateUser action with updatedFields and user ID
    dispatch(updateUser(updatedFields, currentUser._id, 'Student'));

    setIsEditing(false);
  };

  const handleCancel = () => {
    // Reset to original values
    setName(currentUser?.name || '');
    setRollNum(currentUser?.rollNum || '');
    setClassName(sclassName?.sclassName || '');
    setSchoolName(studentSchool?.schoolName || '');

    setIsEditing(false);
  };

  return (
    <Container maxWidth="sm">
      <ProfileCard elevation={6}>
        <Box display="flex" justifyContent="center" mt={4} mb={3}>
          <StyledAvatar alt="Student Avatar" sx={{ width: 130, height: 130 }}>
            {name ? String(name).charAt(0).toUpperCase() : 'S'}
          </StyledAvatar>
        </Box>

        {isEditing ? (
          <>
            <TextField
              label="Full Name"
              fullWidth
              margin="normal"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <TextField
              label="Roll Number"
              fullWidth
              margin="normal"
              value={rollNum}
              onChange={(e) => setRollNum(e.target.value)}
            />
            <TextField
              label="Class"
              fullWidth
              margin="normal"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
            <TextField
              label="School"
              fullWidth
              margin="normal"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
            />
          </>
        ) : (
          <>
            <Typography variant="h4" align="center" fontWeight="700" gutterBottom>
              {name || 'Student Name'}
            </Typography>

            <Typography variant="subtitle1" align="center" color="#555" gutterBottom>
              Roll No: <strong>{rollNum || 'N/A'}</strong>
            </Typography>

            <InfoGrid container spacing={3} mt={1} mb={4}>
              <InfoItem item xs={12} sm={6}>
                <Label>Class</Label>
                <Value>{className || 'N/A'}</Value>
              </InfoItem>
              <InfoItem item xs={12} sm={6}>
                <Label>School</Label>
                <Value>{schoolName || 'N/A'}</Value>
              </InfoItem>
            </InfoGrid>
          </>
        )}

        <Box
          display="flex"
          justifyContent="center"
          gap={2}
          mb={4}
          mt={isEditing ? 2 : 0}
        >
          {isEditing ? (
            <>
              <Button variant="contained" color="primary" onClick={handleSave} disabled={loading}>
                Save
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleCancel} disabled={loading}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="contained" onClick={handleEditToggle}>
              Edit Profile
            </Button>
          )}
        </Box>

        {error && (
          <Typography color="error" align="center" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
        {response && !error && (
          <Typography color="success.main" align="center" sx={{ mb: 2 }}>
            Profile updated successfully!
          </Typography>
        )}
      </ProfileCard>
    </Container>
  );
};

export default StudentProfile;

const ProfileCard = styled(Paper)`
  padding: 40px 30px 30px 30px;
  margin-bottom: 30px;
  border-radius: 20px;
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.12);
  background: #fefefe;
`;

const StyledAvatar = styled(Avatar)`
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  font-size: 3.5rem !important;
  font-weight: 700;
  color: white !important;
  box-shadow: 0 6px 12px rgba(37, 117, 252, 0.4);
`;

const InfoGrid = styled(Grid)`
  margin-top: 16px;
  margin-bottom: 20px;
`;

const InfoItem = styled(Grid)`
  display: flex;
  flex-direction: column;
`;

const Label = styled(Typography)`
  font-weight: 600;
  color: #666;
  font-size: 0.95rem;
  margin-bottom: 6px;
  text-transform: uppercase;
`;

const Value = styled(Typography)`
  font-weight: 700;
  color: #222;
  font-size: 1.1rem;
`;
