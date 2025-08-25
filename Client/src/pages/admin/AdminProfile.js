import React, { useState } from 'react';
import {
  Box,
  Button,
  Collapse,
  TextField,
  Typography,
  Paper,
  Stack,
} from '@mui/material';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { updateUser } from '../../redux/userRelated/userHandle';
import { useNavigate } from 'react-router-dom';

const AdminProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentUser } = useSelector((state) => state.user);

  const [showEdit, setShowEdit] = useState(false);
  const [name, setName] = useState(currentUser.name || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [schoolName, setSchoolName] = useState(currentUser.schoolName || '');
  const [password, setPassword] = useState('');

  const handleToggleEdit = () => setShowEdit((prev) => !prev);

  const submitHandler = (e) => {
    e.preventDefault();

    const fields = password
      ? { name, email, schoolName, password }
      : { name, email, schoolName };

    dispatch(updateUser(fields, currentUser._id, 'Admin'));
    setShowEdit(false);
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 4,
        maxWidth: 500,
        mx: 'auto',
        mt: 6,
        borderRadius: 3,
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      }}
    >
      <Typography variant="h5" fontWeight="bold" mb={2} textAlign="center">
        Admin Profile
      </Typography>

      <Stack spacing={1} mb={3}>
        <Typography>
          <strong>Name:</strong> {currentUser.name}
        </Typography>
        <Typography>
          <strong>Email:</strong> {currentUser.email}
        </Typography>
        <Typography>
          <strong>School:</strong> {currentUser.schoolName}
        </Typography>
      </Stack>

      <Button
        variant="contained"
        onClick={handleToggleEdit}
        endIcon={showEdit ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        fullWidth
        sx={{ mb: 2 }}
      >
        {showEdit ? 'Cancel' : 'Edit Profile'}
      </Button>

      <Collapse in={showEdit} timeout="auto" unmountOnExit>
        <Box component="form" onSubmit={submitHandler} noValidate>
          <TextField
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="School Name"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            helperText="Leave blank to keep current password"
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 3 }}
            color="primary"
          >
            Update
          </Button>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default AdminProfile;
