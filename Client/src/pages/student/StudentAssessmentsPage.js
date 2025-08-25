import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, Typography, Button, Modal, Tabs, Tab, Paper, Divider, Chip
} from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  maxWidth: '90vw',
  maxHeight: '90vh',
  bgcolor: '#fff',
  borderRadius: 4,
  boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
  p: 4,
  outline: 'none',
  overflowY: 'auto',
};

const cardStyle = {
  mt: 3,
  p: 3,
  borderRadius: 3,
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  bgcolor: '#fafafa',
  transition: 'transform 0.15s ease-in-out',
  '&:hover': {
    transform: 'scale(1.02)',
    boxShadow: '0 6px 18px rgba(0,0,0,0.15)',
  },
};

const submitButtonStyles = {
  width: 140,
  fontWeight: 600,
  textTransform: 'none',
  boxShadow: '0 4px 10px rgba(25, 118, 210, 0.3)',
};

const submittedButtonStyles = {
  width: 140,
  pointerEvents: 'none',
  backgroundColor: '#4caf50',
  color: '#fff',
  fontWeight: 600,
  textTransform: 'none',
  boxShadow: '0 4px 10px rgba(76, 175, 80, 0.5)',
  '&.Mui-disabled': {
    backgroundColor: '#4caf50',
    color: '#fff',
  },
};

const StudentAssessmentsPage = () => {
  const [assessments, setAssessments] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const { currentUser } = useSelector((state) => state.user);
  const [submissionFile, setSubmissionFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // use your env variable
  const BASE_URL = process.env.REACT_APP_BASE_URL;

 // Update the fetchAssessments function in StudentAssessmentsPage.js

const fetchAssessments = useCallback(async (showRefreshIndicator = false) => {
  try {
    if (showRefreshIndicator) setRefreshing(true);
    
    // Option 1: Try the query parameter approach first
    let response;
    try {
      response = await axios.get(
        `${BASE_URL}/Assessment?traineeId=${currentUser._id}`
      );
    } catch (error) {
      if (error.response?.status === 404) {
        // Fallback to alternative route
        console.log('Falling back to alternative route...');
        response = await axios.get(
          `${BASE_URL}/assessments/trainee/${currentUser._id}`
        );
      } else {
        throw error;
      }
    }

    if (response.data) {
      const data = response.data.map((item) => {
        const userSubmission = item.submissions?.find(
          submission => submission.traineeId === currentUser._id
        );
        const isSubmitted = !!userSubmission;
        return { ...item, isSubmitted, userSubmission };
      });

      // detect new graded submissions
      if (assessments.length > 0) {
        data.forEach((assessment) => {
          const oldAssessment = assessments.find(a => a._id === assessment._id);
          if (
            oldAssessment &&
            oldAssessment.userSubmission &&
            assessment.userSubmission
          ) {
            if (
              oldAssessment.userSubmission.status === 'pending' &&
              assessment.userSubmission.status === 'graded'
            ) {
              toast.success(`New grade available for: ${assessment.title}`, {
                position: "top-right",
                autoClose: 5000,
              });
            }
          }
        });
      }
      setAssessments(data);
    }
  } catch (error) {
    console.error('Error fetching assessments:', error);
    if (!showRefreshIndicator) {
      toast.error('Failed to fetch assessments');
    }
  } finally {
    if (showRefreshIndicator) setRefreshing(false);
  }
}, [BASE_URL, currentUser._id]);

  useEffect(() => {
    fetchAssessments();
    const interval = setInterval(() => {
      fetchAssessments();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchAssessments]);

  const handleOpen = (assessment) => {
    setSelectedAssessment(assessment);
    setOpen(true);
    setTabValue(0);
    setSubmissionFile(null);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedAssessment(null);
    setSubmissionFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!submissionFile) {
      toast.error('Please select a file to submit.');
      return;
    }
    if (selectedAssessment?.isSubmitted) {
      toast.error('Assessment already submitted.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('traineeId', currentUser._id);
      formData.append('submissionFile', submissionFile);

      const response = await axios.post(
        `${BASE_URL}/Assessment/${selectedAssessment._id}/submit`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      if (response.data.submission) {
        toast.success('Assessment Submitted Successfully');
        setAssessments(prev =>
          prev.map(a =>
            a._id === selectedAssessment._id ? { ...a, isSubmitted: true } : a
          )
        );
        handleClose();
        await fetchAssessments();
      } else {
        throw new Error(response.data.message || 'Submission failed');
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to submit assessment: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const isFileUrl = (url) => {
    if (!url) return false;
    return url.includes('cloudinary.com') || url.startsWith('http');
  };

  const getStatusColor = (submission) => {
    if (!submission) return 'default';
    if (submission.status === 'graded') return 'success';
    if (submission.status === 'pending') return 'warning';
    return 'default';
  };

  const getStatusText = (submission) => {
    if (!submission) return 'Not Submitted';
    if (submission.status === 'graded') return 'Graded';
    if (submission.status === 'pending') return 'Pending Review';
    return submission.status;
  };

  const handleRefreshGrades = () => {
    fetchAssessments(true);
    toast.info('Checking for new grades...', { autoClose: 2000 });
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', px: 2, py: 4, fontFamily: "'Poppins', sans-serif" }}>
      <Typography 
        variant="h4" 
        gutterBottom 
        sx={{ fontWeight: '700', color: '#1976d2', textAlign: 'center', mb: 4 }}
      >
        Your Assessments
      </Typography>

      {/* Refresh Button and Status */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <Button 
          variant="outlined" 
          onClick={handleRefreshGrades}
          disabled={refreshing}
          sx={{ textTransform: 'none', fontWeight: 600, minWidth: 160 }}
        >
          {refreshing ? 'Checking...' : '🔄 Check for New Grades'}
        </Button>
      </Box>

      {assessments.length === 0 ? (
        <Typography
          variant="body1"
          align="center"
          sx={{ mt: 6, fontStyle: 'italic', color: '#555' }}
        >
          No assignments are available yet.
        </Typography>
      ) : (
        assessments.map((assessment) => (
          <Box key={assessment._id} sx={cardStyle}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#0d47a1' }}>
              {assessment.title}
            </Typography>
            <Typography sx={{ mb: 1, color: '#555' }}>{assessment.details}</Typography>
            <Typography sx={{ mb: 1, fontSize: 14, fontWeight: 500, color: '#333' }}>
              <strong>Type:</strong> {assessment.type}
            </Typography>
            <Typography sx={{ mb: 2, fontSize: 14, color: '#333' }}>
              <strong>Due:</strong> {new Date(assessment.submissionDate).toLocaleDateString()}
            </Typography>

            {/* Status and Score Display with Last Updated */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
              <Chip 
                label={getStatusText(assessment.userSubmission)}
                color={getStatusColor(assessment.userSubmission)}
                size="small"
              />
              {assessment.userSubmission?.status === 'graded' && assessment.userSubmission?.score && (
                <Chip 
                  label={`Score: ${assessment.userSubmission.score}`}
                  color="success"
                  variant="filled"
                  size="small"
                  sx={{ fontWeight: 600, fontSize: 12 }}
                />
              )}
              {assessment.userSubmission?.status === 'graded' && (
                <Typography variant="caption" sx={{ color: '#666', fontSize: 11 }}>
                  Graded: {new Date(assessment.userSubmission.gradedAt || assessment.userSubmission.submittedAt).toLocaleDateString()}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button 
                variant="contained" 
                onClick={() => handleOpen(assessment)}
                disabled={loading}
                sx={{ ...submitButtonStyles }}
              >
                View & Submit
              </Button>

              {assessment.isSubmitted && (
                <Button
                  disabled
                  variant="contained"
                  color="success"
                  sx={submittedButtonStyles}
                >
                  Submitted ✔
                </Button>
              )}
            </Box>
          </Box>
        ))
      )}

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="assessment-modal-title"
        aria-describedby="assessment-modal-description"
      >
        <Box sx={style}>
          <Typography
            id="assessment-modal-title"
            variant="h5"
            component="h2"
            gutterBottom
            sx={{ fontWeight: '700', color: '#1976d2' }}
          >
            {selectedAssessment?.title}
          </Typography>

          <Tabs 
            value={tabValue} 
            onChange={(e, newVal) => setTabValue(newVal)} 
            sx={{ mb: 3, borderBottom: '1px solid #e0e0e0' }}
            textColor="primary"
            indicatorColor="primary"
            variant="fullWidth"
          >
            <Tab label="View Assignment" />
            <Tab label="Submit" disabled={selectedAssessment?.isSubmitted} />
            <Tab label="My Grade" disabled={!selectedAssessment?.userSubmission} />
          </Tabs>

          {/* Tab 1: View Assignment */}
          {tabValue === 0 && selectedAssessment && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Assignment Details:
              </Typography>
              
              <Paper sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  <strong>Details:</strong> {selectedAssessment.details}
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  <strong>Type:</strong> {selectedAssessment.type}
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  <strong>Due Date:</strong> {new Date(selectedAssessment.submissionDate).toLocaleDateString()}
                </Typography>
              </Paper>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Assignment Content:
              </Typography>

              {/* Text content */}
              {selectedAssessment.content && !isFileUrl(selectedAssessment.content) && (
                <Paper sx={{ p: 2, mb: 2, bgcolor: '#f0f7ff', border: '1px solid #e3f2fd' }}>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedAssessment.content}
                  </Typography>
                </Paper>
              )}

              {/* File content */}
              {(selectedAssessment.fileUrl || (selectedAssessment.content && isFileUrl(selectedAssessment.content))) && (
                <Box sx={{ mb: 2 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => window.open(selectedAssessment.fileUrl || selectedAssessment.content, '_blank')}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    📎 View Assignment File
                  </Button>
                </Box>
              )}

              {!selectedAssessment.content && !selectedAssessment.fileUrl && (
                <Typography sx={{ fontStyle: 'italic', color: '#666', textAlign: 'center', py: 2 }}>
                  No additional content available for this assessment
                </Typography>
              )}

              {selectedAssessment.isSubmitted && (
                <Paper sx={{ p: 2, mt: 3, bgcolor: '#e8f5e8', border: '1px solid #4caf50' }}>
                  <Typography 
                    color="success.main" 
                    sx={{ fontWeight: 'bold', fontSize: 16, textAlign: 'center' }}
                  >
                    ✅ This assessment has been submitted
                  </Typography>
                </Paper>
              )}
            </Box>
          )}

          {/* Tab 2: Submit Form */}
          {tabValue === 1 && selectedAssessment && !selectedAssessment.isSubmitted && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Submit Your Work:
              </Typography>
              
              <form onSubmit={handleSubmit}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                    Select file to submit:
                  </Typography>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt,.zip"
                    onChange={(e) => setSubmissionFile(e.target.files[0])}
                    style={{
                      width: '100%',
                      border: '2px dashed #1976d2',
                      borderRadius: 8,
                      padding: '16px',
                      fontSize: 14,
                      backgroundColor: '#f8f9fa',
                    }}
                    disabled={loading}
                  />
                  {submissionFile && (
                    <Typography variant="body2" sx={{ mt: 1, color: '#1976d2', fontWeight: 600 }}>
                      📎 Selected: {submissionFile.name}
                    </Typography>
                  )}
                </Box>

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button 
                    variant="outlined" 
                    onClick={handleClose} 
                    disabled={loading}
                    sx={{ textTransform: 'none' }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="contained" 
                    disabled={loading || !submissionFile}
                    sx={{ ...submitButtonStyles }}
                  >
                    {loading ? 'Submitting...' : 'Submit Assignment'}
                  </Button>
                </Box>
              </form>
            </Box>
          )}

          {/* Tab 3: My Grade */}
          {tabValue === 2 && selectedAssessment && selectedAssessment.userSubmission && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                My Grade & Feedback:
              </Typography>
              
              <Paper sx={{ p: 3, bgcolor: '#f8f9fa' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    <strong>Status:</strong>
                  </Typography>
                  <Chip 
                    label={getStatusText(selectedAssessment.userSubmission)}
                    color={getStatusColor(selectedAssessment.userSubmission)}
                    size="small"
                  />
                </Box>

                <Typography variant="body1" sx={{ mb: 2 }}>
                  <strong>Submitted On:</strong> {new Date(selectedAssessment.userSubmission.submittedAt).toLocaleString()}
                </Typography>

                {selectedAssessment.userSubmission.gradedAt && (
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    <strong>Graded On:</strong> {new Date(selectedAssessment.userSubmission.gradedAt).toLocaleString()}
                  </Typography>
                )}

                {selectedAssessment.userSubmission.status === 'graded' ? (
                  <>
                    <Divider sx={{ my: 2 }} />
                    
                    {/* Show combined score and feedback summary at the top if both exist */}
                    {selectedAssessment.userSubmission.score && selectedAssessment.userSubmission.feedback && (
                      <Paper sx={{ 
                        p: 3, 
                        mb: 3, 
                        background: 'linear-gradient(135deg, #e8f5e8 0%, #f0f7ff 100%)',
                        border: '2px solid #4caf50',
                        borderRadius: 3,
                        textAlign: 'center'
                      }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b5e20', mb: 1 }}>
                          🎯 {selectedAssessment.userSubmission.score}
                        </Typography>
                        <Typography variant="body1" sx={{ 
                          color: '#2e7d32', 
                          fontWeight: 500,
                          fontStyle: 'italic'
                        }}>
                          "{selectedAssessment.userSubmission.feedback}"
                        </Typography>
                      </Paper>
                    )}

                    {/* Show score only if no feedback */}
                    {selectedAssessment.userSubmission.score && !selectedAssessment.userSubmission.feedback && (
                      <Paper sx={{ p: 3, mb: 2, bgcolor: '#e8f5e8', border: '2px solid #4caf50', borderRadius: 2 }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#2e7d32', textAlign: 'center', mb: 1 }}>
                          🎯 Your Score
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1b5e20', textAlign: 'center' }}>
                          {selectedAssessment.userSubmission.score}
                        </Typography>
                      </Paper>
                    )}

                    {/* Show feedback only if no score */}
                    {selectedAssessment.userSubmission.feedback && !selectedAssessment.userSubmission.score && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
                          📝 Teacher's Feedback:
                        </Typography>
                        <Paper sx={{ 
                          p: 3, 
                          bgcolor: '#f0f7ff', 
                          border: '2px solid #e3f2fd',
                          borderRadius: 2,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              whiteSpace: 'pre-wrap', 
                              lineHeight: 1.8,
                              fontSize: '16px',
                              color: '#333'
                            }}
                          >
                            {selectedAssessment.userSubmission.feedback}
                          </Typography>
                        </Paper>
                      </Box>
                    )}

                    {/* Show feedback section when both score and feedback exist */}
                    {selectedAssessment.userSubmission.score && selectedAssessment.userSubmission.feedback && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
                          📝 Detailed Feedback:
                        </Typography>
                        <Paper sx={{ 
                          p: 3, 
                          bgcolor: '#f0f7ff', 
                          border: '2px solid #e3f2fd',
                          borderRadius: 2,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              whiteSpace: 'pre-wrap', 
                              lineHeight: 1.8,
                              fontSize: '16px',
                              color: '#333'
                            }}
                          >
                            {selectedAssessment.userSubmission.feedback}
                          </Typography>
                        </Paper>
                      </Box>
                    )}

                    {!selectedAssessment.userSubmission.feedback && !selectedAssessment.userSubmission.score && (
                      <Typography sx={{ fontStyle: 'italic', color: '#666', textAlign: 'center', py: 2 }}>
                        Grade recorded but no feedback provided yet
                      </Typography>
                    )}

                    {!selectedAssessment.userSubmission.feedback && selectedAssessment.userSubmission.score && (
                      <Typography sx={{ fontStyle: 'italic', color: '#666', textAlign: 'center', py: 1 }}>
                        No written feedback provided
                      </Typography>
                    )}
                  </>
                ) : (
                  <Paper sx={{ p: 2, bgcolor: '#fff3e0', border: '1px solid #ff9800' }}>
                    <Typography 
                      color="#e65100" 
                      sx={{ fontWeight: 'bold', fontSize: 16, textAlign: 'center' }}
                    >
                      ⏳ Your submission is being reviewed
                    </Typography>
                    <Typography variant="body2" sx={{ textAlign: 'center', mt: 1, color: '#666' }}>
                      Please check back later for your grade and feedback
                    </Typography>
                  </Paper>
                )}

                <Divider sx={{ my: 2 }} />

                <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                  Your Submission:
                </Typography>
                {selectedAssessment.userSubmission.fileUrl && (
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => window.open(selectedAssessment.userSubmission.fileUrl, '_blank')}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    📎 View My Submitted File
                  </Button>
                )}
              </Paper>
            </Box>
          )}
        </Box>
      </Modal>

      <ToastContainer position="top-right" />
    </Box>
  );
};

export default StudentAssessmentsPage;