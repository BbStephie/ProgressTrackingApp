import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  IconButton,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import { Add, Delete, ExpandMore } from "@mui/icons-material";
import axios from "axios";

const AddSchemeModal = ({ open, handleClose, subjectId, onSuccess }) => {
  const [moduleTitle, setModuleTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [details, setDetails] = useState("");
  const [topics, setTopics] = useState([]);
  console.log("subjectId: ", subjectId);

  const addTopic = () => setTopics([...topics, { title: "", subTopics: [] }]);
  const removeTopic = (index) =>
    setTopics(topics.filter((_, i) => i !== index));
  const updateTopicTitle = (index, value) => {
    const newTopics = [...topics];
    newTopics[index].title = value;
    setTopics(newTopics);
  };
  const addSubTopic = (tIndex) => {
    const newTopics = [...topics];
    newTopics[tIndex].subTopics.push({ title: "" });
    setTopics(newTopics);
  };
  const updateSubTopicTitle = (tIndex, sIndex, value) => {
    const newTopics = [...topics];
    newTopics[tIndex].subTopics[sIndex].title = value;
    setTopics(newTopics);
  };
  const removeSubTopic = (tIndex, sIndex) => {
    const newTopics = [...topics];
    newTopics[tIndex].subTopics = newTopics[tIndex].subTopics.filter(
      (_, i) => i !== sIndex
    );
    setTopics(newTopics);
  };

  const handleSave = async () => {
    if (!moduleTitle.trim()) return alert("Module title is required");

    try {
      const payload = {
        moduleTitle,
        deadline,
        details,
        topics: topics.map((t) => ({
          title: t.title,
          subTopics: t.subTopics.map((s) => ({ title: s.title })),
        })),
      };

      await axios.post(
        `http://localhost:5000/Subject/${subjectId}/scheme`,
        payload
      );
      if (onSuccess) onSuccess();
      handleClose();
      setModuleTitle("");
      setDeadline("");
      setDetails("");
      setTopics([]);
    } catch (err) {
      console.error("Error saving scheme:", err);
      alert("Failed to save scheme of work");
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Add Scheme of Work</DialogTitle>
      <DialogContent
        dividers
        sx={{ maxHeight: "70vh", overflowY: "auto", width: "100%" }}
      >
        <TextField
          fullWidth
          label="Module Title"
          value={moduleTitle}
          onChange={(e) => setModuleTitle(e.target.value)}
          margin="normal"
        />
        <TextField
          fullWidth
          type="date"
          label="Deadline"
          InputLabelProps={{ shrink: true }}
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          margin="normal"
        />
        <TextField
          fullWidth
          label="Details"
          multiline
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          margin="normal"
        />

        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Topics</Typography>
          {topics.map((topic, tIndex) => (
            <Accordion key={tIndex} sx={{ mb: 1 }}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <TextField
                  fullWidth
                  placeholder={`Topic ${tIndex + 1}`}
                  value={topic.title}
                  onChange={(e) => updateTopicTitle(tIndex, e.target.value)}
                />
              </AccordionSummary>
              <AccordionDetails>
                {topic.subTopics.map((sub, sIndex) => (
                  <Box
                    key={sIndex}
                    sx={{ display: "flex", alignItems: "center", mb: 1 }}
                  >
                    <TextField
                      fullWidth
                      placeholder={`Subtopic ${sIndex + 1}`}
                      value={sub.title}
                      onChange={(e) =>
                        updateSubTopicTitle(tIndex, sIndex, e.target.value)
                      }
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeSubTopic(tIndex, sIndex)}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<Add />}
                  onClick={() => addSubTopic(tIndex)}
                  sx={{ mt: 1 }}
                >
                  Add Subtopic
                </Button>
                <Button
                  color="error"
                  onClick={() => removeTopic(tIndex)}
                  sx={{ mt: 1, ml: 1 }}
                >
                  Remove Topic
                </Button>
              </AccordionDetails>
            </Accordion>
          ))}

          <Button startIcon={<Add />} onClick={addTopic} sx={{ mt: 1 }}>
            Add Topic
          </Button>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSave}>
          Save Scheme
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddSchemeModal;
