import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Modal, TextField, Select, MenuItem, FormControl, InputLabel, Card, CardContent, Tabs, Tab, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Styling for the modal
const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 600,
    maxHeight: '90vh',
    overflowY: 'auto',
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

// Main component for the Assessments Page
const AssessmentsPage = () => {
    // Correcting the useSelector state path from 'wear out' to 'user'
    const { currentUser } = useSelector((state) => state.user);
    
    // State for managing assessments
    const [assessments, setAssessments] = useState([]);
    
    // State for the main modal
    const [open, setOpen] = useState(false);
    const [tabValue, setTabValue] = useState(0);
    const [selectedAssessment, setSelectedAssessment] = useState(null);

    // State for submissions view
    const [submissions, setSubmissions] = useState([]);
    const [loadingSubmissions, setLoadingSubmissions] = useState(false);
    const [submissionsError, setSubmissionsError] = useState(null);

    // State for the new assessment form
    const [newAssessment, setNewAssessment] = useState({
        title: '',
        details: '',
        content: '',
        submissionDate: '',
        type: '',
        subject: currentUser?.teachSubject?._id,
        teacher: currentUser?._id
    });
    
    // State for grading a submission - Updated to track individual submission grades
    const [gradeFormData, setGradeFormData] = useState({});

    const [pendingCount, setPendingCount] = useState(0);
    const [loadingAssessments, setLoadingAssessments] = useState(true);

    // State for delete confirmation dialog
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [assessmentToDelete, setAssessmentToDelete] = useState(null);

    // Fetch assessments and pending count on component mount
    useEffect(() => {
        fetchAssessments();
        fetchPendingCount();
    }, [currentUser]);

    // Fetch all assessments from the backend
    const fetchAssessments = async () => {
        try {
            setLoadingAssessments(true);
            const response = await axios.get('http://localhost:5000/Assessment');
            setAssessments(response.data);
            setLoadingAssessments(false);
        } catch (error) {
            console.error('Error fetching assessments:', error);
            toast.error('Error fetching assessments');
            setLoadingAssessments(false);
        }
    };

    // Fetch the count of all pending submissions for the current teacher
    const fetchPendingCount = async () => {
        if (!currentUser || !currentUser._id) return;
        try {
            const response = await axios.get(`http://localhost:5000/teacher/${currentUser._id}/pending-submissions`);
            setPendingCount(response.data.count);
        } catch (error) {
            console.error('Error fetching pending count:', error);
        }
    };

    // Fetch all submissions for a specific assessment
    const fetchSubmissions = async (assessmentId) => {
        try {
            setLoadingSubmissions(true);
            setSubmissionsError(null);
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token,
                    'Content-Type': 'application/json',
                },
            };
            const response = await axios.get(`http://localhost:5000/Assessment/${assessmentId}/submissions`, config);
            setSubmissions(response.data);
            
            // Initialize grade form data for each submission
            const initialGradeData = {};
            response.data.forEach(submission => {
                initialGradeData[submission._id] = {
                    score: submission.score || '',
                    feedback: submission.feedback || ''
                };
            });
            setGradeFormData(initialGradeData);
            
            setLoadingSubmissions(false);
        } catch (error) {
            console.error('Error fetching submissions:', error.response?.data || error.message);
            setSubmissionsError('Error fetching submissions. Please try again later.');
            toast.error('Error fetching submissions');
            setLoadingSubmissions(false);
        }
    };

    // Handle modal open and close
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setTabValue(0);
        setSelectedAssessment(null);
        setSubmissions([]);
        setNewAssessment({
            title: '',
            details: '',
            content: '',
            submissionDate: '',
            type: '',
            subject: currentUser?.teachSubject?._id,
            teacher: currentUser?._id
        });
        setGradeFormData({});
    };

    // Handle form input changes for new assessment
    const handleInputChange = (e) => {
        setNewAssessment({ ...newAssessment, [e.target.name]: e.target.value });
    };

    // Handle file input changes for new assessment
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNewAssessment({ ...newAssessment, contentFile: file });
        }
    };

    // Handle grade form changes for individual submissions
    const handleGradeFormChange = (submissionId, field, value) => {
        setGradeFormData(prev => ({
            ...prev,
            [submissionId]: {
                ...prev[submissionId],
                [field]: value
            }
        }));
    };

    // Handle submission of the new assessment form
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            Object.keys(newAssessment).forEach(key => {
                if (key !== 'contentFile' && newAssessment[key]) {
                    formData.append(key, newAssessment[key]);
                }
            });
            if (newAssessment.contentFile) {
                formData.append('contentFile', newAssessment.contentFile);
            }
            const response = await axios.post('http://localhost:5000/Assessment', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.status === 200 || response.status === 201) {
                toast.success('Assessment created successfully!');
                fetchAssessments();
                fetchPendingCount();
                handleClose();
            }
        } catch (error) {
            console.error('Error creating assessment:', error);
            const errorMessage = error.response?.data?.message || error.response?.data?.details?.join(', ') || 'An unexpected error occurred.';
            toast.error(`Error creating assessment: ${errorMessage}`);
        }
    };

    // Handle deletion of an assessment
    const handleDelete = (id) => {
        setAssessmentToDelete(id);
        setConfirmModalOpen(true);
    };

    // Handle confirmation of deletion
    const handleConfirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/Assessment/${assessmentToDelete}`);
            toast.success("Assessment deleted successfully!");
            fetchAssessments();
            fetchPendingCount();
        } catch (error) {
            console.error('Error deleting assessment:', error);
            toast.error('Error deleting assessment');
        } finally {
            setConfirmModalOpen(false);
            setAssessmentToDelete(null);
        }
    };

    // Handle viewing submissions for a specific assessment
    const handleViewSubmissions = (assessment) => {
        setSelectedAssessment(assessment);
        fetchSubmissions(assessment._id);
        setTabValue(1);
        handleOpen();
    };

    // Handle submitting a grade for a submission
    const handleGradeSubmission = async (submissionId) => {
        try {
            const gradeData = gradeFormData[submissionId];
            if (!gradeData || (!gradeData.score && !gradeData.feedback)) {
                toast.error('Please provide a score or feedback');
                return;
            }

            const payload = {
                score: gradeData.score ? Number(gradeData.score) : null,
                feedback: gradeData.feedback || '',
                trainerId: currentUser?._id
            };

            await axios.put(`http://localhost:5000/submissions/${submissionId}/grade`, payload);
            toast.success('Submission graded successfully!');
            
            // Re-fetch submissions to update the list
            if (selectedAssessment) {
                fetchSubmissions(selectedAssessment._id);
            }
            fetchPendingCount();
        } catch (error) {
            console.error('Error grading submission:', error);
            toast.error('Error grading submission');
        }
    };

    // Render the form for creating a new assessment
    const renderAssessmentForm = () => (
        <form onSubmit={handleSubmit} encType="multipart/form-data">
            <TextField
                fullWidth
                margin="normal"
                name="title"
                label="Assessment Title"
                variant="outlined"
                value={newAssessment.title}
                onChange={handleInputChange}
                required
            />
            <TextField
                fullWidth
                margin="normal"
                name="details"
                label="Assessment Details"
                variant="outlined"
                multiline
                rows={3}
                value={newAssessment.details}
                onChange={handleInputChange}
                required
            />
            <TextField
                fullWidth
                margin="normal"
                name="content"
                label="Assessment Content/Instructions"
                variant="outlined"
                multiline
                rows={4}
                value={newAssessment.content}
                onChange={handleInputChange}
                placeholder="Enter assessment instructions or content here..."
                required
            />
            <TextField
                fullWidth
                margin="normal"
                name="submissionDate"
                label="Submission Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={newAssessment.submissionDate}
                onChange={handleInputChange}
                required
            />
            <FormControl fullWidth margin="normal">
                <InputLabel>Assessment Type</InputLabel>
                <Select
                    name="type"
                    value={newAssessment.type}
                    onChange={handleInputChange}
                    required
                >
                    <MenuItem value="project">Project</MenuItem>
                    <MenuItem value="quiz">Quiz</MenuItem>
                    <MenuItem value="assignment">Assignment</MenuItem>
                    <MenuItem value="exercise">Exercise</MenuItem>
                </Select>
            </FormControl>

            <TextField
                fullWidth
                margin="normal"
                name="subject"
                label="Subject"
                value={currentUser?.teachSubject?.subName || 'Not specified'}
                disabled
                InputLabelProps={{ shrink: true }}
            />

            <Box sx={{ mt: 2, mb: 2 }}>
                <Typography variant="body2" gutterBottom>
                    Upload Assessment File (Optional):
                </Typography>
                <input
                    type="file"
                    name="contentFile"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                    style={{ marginTop: '8px', width: '100%' }}
                />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button
                    variant="contained"
                    type="submit"
                    sx={{ mr: 2 }}
                >
                    Create Assessment
                </Button>
                <Button
                    variant="outlined"
                    onClick={handleClose}
                >
                    Cancel
                </Button>
            </Box>
        </form>
    );

    // Render the submissions view
    const renderSubmissions = () => {
        const pendingSubmissions = submissions.filter(sub => sub.status === 'pending');
        const gradedSubmissions = submissions.filter(sub => sub.status === 'graded');

        return (
            <Box>
                <Typography variant="h6" gutterBottom>
                    Submissions for: {selectedAssessment?.title}
                </Typography>
                
                {loadingSubmissions ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : submissionsError ? (
                    <Typography color="error">{submissionsError}</Typography>
                ) : submissions.length === 0 ? (
                    <Typography color="textSecondary">No submissions found for this assessment.</Typography>
                ) : (
                    <>
                        {/* Pending Submissions Section */}
                        <Typography variant="h6" component="h3" sx={{ mt: 3 }}>
                            Pending Submissions ({pendingSubmissions.length})
                        </Typography>
                        {pendingSubmissions.length > 0 ? (
                            pendingSubmissions.map((submission, index) => (
                                <Card key={submission._id || index} sx={{ mb: 2, bgcolor: '#fff3e0' }}>
                                    <CardContent>
                                        <Typography variant="subtitle1">
                                            Student: <strong>{submission.traineeId?.name}</strong>
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary">
                                            Submitted: {new Date(submission.submittedAt).toLocaleString()}
                                        </Typography>
                                        <Typography variant="body1" sx={{ mt: 1 }}>
                                            <strong>File:</strong> 
                                            <a 
                                                href={submission.fileUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                style={{ marginLeft: '8px' }}
                                            >
                                                {submission.fileName}
                                            </a>
                                        </Typography>
                                        <Box sx={{ mt: 2 }}>
                                            <Typography variant="subtitle2" gutterBottom>
                                                Grade Submission:
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                                                <TextField
                                                    label="Score (0-100)"
                                                    variant="outlined"
                                                    size="small"
                                                    type="number"
                                                    inputProps={{ min: 0, max: 100 }}
                                                    value={gradeFormData[submission._id]?.score || ''}
                                                    onChange={(e) => handleGradeFormChange(submission._id, 'score', e.target.value)}
                                                    sx={{ minWidth: 120 }}
                                                />
                                                <TextField
                                                    label="Feedback"
                                                    variant="outlined"
                                                    size="small"
                                                    value={gradeFormData[submission._id]?.feedback || ''}
                                                    onChange={(e) => handleGradeFormChange(submission._id, 'feedback', e.target.value)}
                                                    multiline
                                                    rows={2}
                                                    sx={{ minWidth: 250, flexGrow: 1 }}
                                                />
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    size="small"
                                                    onClick={() => handleGradeSubmission(submission._id)}
                                                    sx={{ minHeight: '40px' }}
                                                >
                                                    Submit Grade
                                                </Button>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Typography color="textSecondary">No pending submissions.</Typography>
                        )}

                        {/* Graded Submissions Section */}
                        <Typography variant="h6" component="h3" sx={{ mt: 3 }}>
                            Graded Submissions ({gradedSubmissions.length})
                        </Typography>
                        {gradedSubmissions.length > 0 ? (
                            gradedSubmissions.map((submission, index) => (
                                <Card key={submission._id || index} sx={{ mb: 2, bgcolor: '#e8f5e9' }}>
                                    <CardContent>
                                        <Typography variant="subtitle1">
                                            Student: <strong>{submission.traineeId?.name}</strong>
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary">
                                            Submitted: {new Date(submission.submittedAt).toLocaleString()}
                                        </Typography>
                                        <Typography variant="body1">
                                            <strong>Status:</strong> {submission.status}
                                        </Typography>
                                        <Typography variant="body1">
                                            <strong>Score:</strong> {submission.score || 'N/A'}/100
                                        </Typography>
                                        <Typography variant="body2" sx={{ mt: 1 }}>
                                            <strong>Feedback:</strong> {submission.feedback || 'No feedback provided.'}
                                        </Typography>
                                        <Typography variant="body1" sx={{ mt: 1 }}>
                                            <strong>File:</strong> 
                                            <a 
                                                href={submission.fileUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                style={{ marginLeft: '8px' }}
                                            >
                                                {submission.fileName}
                                            </a>
                                        </Typography>
                                        {submission.gradedAt && (
                                            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                                Graded: {new Date(submission.gradedAt).toLocaleString()}
                                            </Typography>
                                        )}
                                        
                                        {/* Option to update grade */}
                                        <Box sx={{ mt: 2 }}>
                                            <Typography variant="subtitle2" gutterBottom>
                                                Update Grade:
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                                                <TextField
                                                    label="Score (0-100)"
                                                    variant="outlined"
                                                    size="small"
                                                    type="number"
                                                    inputProps={{ min: 0, max: 100 }}
                                                    value={gradeFormData[submission._id]?.score || ''}
                                                    onChange={(e) => handleGradeFormChange(submission._id, 'score', e.target.value)}
                                                    sx={{ minWidth: 120 }}
                                                />
                                                <TextField
                                                    label="Feedback"
                                                    variant="outlined"
                                                    size="small"
                                                    value={gradeFormData[submission._id]?.feedback || ''}
                                                    onChange={(e) => handleGradeFormChange(submission._id, 'feedback', e.target.value)}
                                                    multiline
                                                    rows={2}
                                                    sx={{ minWidth: 250, flexGrow: 1 }}
                                                />
                                                <Button
                                                    variant="outlined"
                                                    color="primary"
                                                    size="small"
                                                    onClick={() => handleGradeSubmission(submission._id)}
                                                    sx={{ minHeight: '40px' }}
                                                >
                                                    Update Grade
                                                </Button>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Typography color="textSecondary">No graded submissions.</Typography>
                        )}
                    </>
                )}
                
                <Button
                    variant="outlined"
                    onClick={() => setTabValue(0)}
                    sx={{ mt: 2 }}
                >
                    Back to Assessments
                </Button>
            </Box>
        );
    };

    return (
        <Box sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>
                Assessment Management
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Button variant="contained" onClick={handleOpen}>
                    Create New Assessment
                </Button>
                {pendingCount > 0 && (
                    <Box
                        sx={{
                            p: 1,
                            borderRadius: 1,
                            bgcolor: 'warning.main',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                        }}
                        onClick={() => {
                            const assessmentsWithPending = assessments.filter(a =>
                                a.submissions.some(s => s.status === 'pending')
                            );
                            setAssessments(assessmentsWithPending);
                            toast.info(`Showing assessments with ${pendingCount} pending submissions.`);
                        }}
                    >
                        <Typography variant="body2">
                            {pendingCount} Pending Submissions
                        </Typography>
                    </Box>
                )}
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 3 }}>
                {loadingAssessments ? (
                    <CircularProgress />
                ) : assessments.length === 0 ? (
                    <Typography>No assessments found.</Typography>
                ) : (
                    assessments.map((assessment) => (
                        <Card key={assessment._id} sx={{ mb: 2 }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>{assessment.title}</Typography>
                                <Typography variant="body2" color="textSecondary" paragraph>
                                    {assessment.details}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Type:</strong> {assessment.type}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Due:</strong> {new Date(assessment.submissionDate).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Submissions:</strong> {assessment.submissions?.length || 0}
                                </Typography>

                                <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => handleViewSubmissions(assessment)}
                                    >
                                        View Submissions ({assessment.submissions?.length || 0})
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="error"
                                        size="small"
                                        onClick={() => handleDelete(assessment._id)}
                                    >
                                        Delete
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    ))
                )}
            </Box>

            <Modal open={open} onClose={handleClose}>
                <Box sx={style}>
                    <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
                        <Tab label="Create Assessment" />
                        <Tab label="View Submissions" disabled={!selectedAssessment} />
                    </Tabs>

                    {tabValue === 0 && (
                        <>
                            <Typography variant="h6" component="h2" gutterBottom>
                                Create New Assessment
                            </Typography>
                            {renderAssessmentForm()}
                        </>
                    )}

                    {tabValue === 1 && renderSubmissions()}
                </Box>
            </Modal>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={confirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
            >
                <DialogTitle>{"Confirm Deletion"}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this assessment? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirmDelete} color="error" autoFocus>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" />
        </Box>
    );
};

export default AssessmentsPage;