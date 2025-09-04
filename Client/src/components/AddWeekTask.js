import React, { useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  TextField,
  Button
} from '@mui/material';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DatePicker from '@mui/lab/DatePicker';
import axios from 'axios';
import { LoadingButton } from '@mui/lab';
import { APP_CONFIG } from '../config/api';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { getSubjectDetails } from '../redux/sclassRelated/sclassHandle';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
};

const AddWeekTask = ({ open, handleClose, subjectId }) => {
  const [formData, setFormData] = useState({
    week: '',
    topic: '',
    description: '',
    deadline: null,
    expectedOutcome: '',
    status: 'Pending',
    completedDate: null,
    completedBy: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const [isCreating, setIsCreating] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsCreating(true);

    let newErrors = {};

    // Check if week is valid
    if (!formData.week || formData.week <= 0) {
      newErrors.week = "Week number must be greater than 0";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return; // stop submission
    }
    setErrors({});

    try {
      const response = await axios.post(`${APP_CONFIG.baseUrl}/Subject/${subjectId}/scheme`, formData);
      handleClose();
      if (response.status === 201) {
        toast.success("New scheme added successfully !");
        dispatch(getSubjectDetails(subjectId, "Subject"));
        return;
      }
      return toast.error(`An error occured adding a scheme: ${response.data?.message}`);
    } catch (error) {
      console.error(`An error occured: ${error}`);
    } finally {
      setIsCreating(false);
    }
  };

  const [errors, setErrors] = useState({});

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={style} component="form" onSubmit={(e) => handleSubmit(e)}>
        <Typography variant="h6" mb={2}>
          Add Week Task
        </Typography>

        <TextField
          fullWidth
          type="number"
          label="Week"
          name="week"
          value={formData.week}
          onChange={handleChange}
          required
          margin="normal"
          error={Boolean(errors.week)}
          helperText={errors.week}
        />

        <TextField
          fullWidth
          label="Topic"
          name="topic"
          value={formData.topic}
          onChange={handleChange}
          required
          margin="normal"
        />

        <TextField
          fullWidth
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          multiline
          rows={3}
          margin="normal"
        />

        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DatePicker
            label="Deadline"
            value={formData.deadline}
            onChange={(newValue) => handleDateChange('deadline', newValue)}
            renderInput={(params) => (
              <TextField {...params} fullWidth margin="normal" required />
            )}
          />
        </LocalizationProvider>

        <TextField
          fullWidth
          label="Expected Outcome"
          name="expectedOutcome"
          value={formData.expectedOutcome}
          onChange={handleChange}
          multiline
          rows={2}
          margin="normal"
        />

        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DatePicker
            label="Completed Date"
            value={formData.completedDate}
            onChange={(newValue) => handleDateChange('completedDate', newValue)}
            renderInput={(params) => <TextField {...params} fullWidth margin="normal" />}
          />
        </LocalizationProvider>

        <Box mt={3} display="flex" justifyContent="space-between">
          <Button variant="outlined" onClick={handleClose}>
            Cancel
          </Button>
          <LoadingButton type="submit" disabled={isCreating} variant="contained">
            {isCreating ? "Saving ..." : "Save"}
          </LoadingButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddWeekTask;
