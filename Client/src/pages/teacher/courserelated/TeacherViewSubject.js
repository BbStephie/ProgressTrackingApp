import { useEffect, useState } from "react";
import axios from "axios";
import {
  getClassStudents,
  getSubjectDetails,
} from "../../../redux/sclassRelated/sclassHandle";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Tab,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Divider,
  Checkbox,
} from "@mui/material";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import StatusBadge from "../../../components/StatusBadge";
import AddSchemeModal from "../../../components/AddSchemeModal";

const TeacherViewSubject = () => {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const { subloading, subjectDetails, sclassStudents, getresponse, error } =
    useSelector((state) => state.sclass);

  const { classID, subjectID } = params;

  useEffect(() => {
    dispatch(getSubjectDetails(subjectID, "Subject"));
    dispatch(getClassStudents(classID));
  }, [dispatch, subjectID, classID]);

  if (error) console.log(error);

  const [value, setValue] = useState("1");
  const handleChange = (event, newValue) => setValue(newValue);

  const [addModal, setAddModal] = useState(false);
  const [schemeItems, setSchemeItems] = useState([]);

  // Fetch scheme items whenever subjectDetails changes
  useEffect(() => {
    if (subjectDetails?.schemeOfWork) {
      setSchemeItems(subjectDetails.schemeOfWork);
    }
  }, [subjectDetails]);

  // Toggle topic status
  const toggleTopicStatus = async (moduleIndex, topicIndex) => {
    const topic = schemeItems[moduleIndex].topics[topicIndex];
    const moduleId = schemeItems[moduleIndex]._id;

    const newStatus = topic.status === "Pending" ? "Completed" : "Pending";
    try {
      await axios.patch(
        `http://localhost:5000/Subject/${subjectID}/scheme/${topic._id}/complete`,
        {
          type: "topic",
          status: newStatus,
          moduleId: moduleId,
        }
      );
      dispatch(getSubjectDetails(subjectID, "Subject"));
      setSchemeItems((prev) =>
        prev.map((module, mIndex) =>
          mIndex === moduleIndex
            ? {
                ...module,
                topics: module.topics.map((t, tIndex) =>
                  tIndex === topicIndex ? { ...t, status: newStatus } : t
                ),
              }
            : module
        )
      );
    } catch (err) {
      console.error("Error updating topic status:", err);
    }
  };

  const toggleSubTopicStatus = async (moduleIndex, topicIndex, subIndex) => {
    const module = schemeItems[moduleIndex];
    const topic = module.topics[topicIndex];
    const sub = topic.subTopics[subIndex];

    const newStatus = sub.status === "Pending" ? "Completed" : "Pending";

    try {
      await axios.patch(
        `http://localhost:5000/Subject/${subjectID}/scheme/${sub._id}/complete`,
        {
          type: "subTopic",
          status: newStatus,
          moduleId: module._id,
          topicId: topic._id,
          subTopicId: sub._id,
        }
      );
      dispatch(getSubjectDetails(subjectID, "Subject"));
      setSchemeItems((prevScheme) =>
        prevScheme.map((mod, mIdx) =>
          mIdx === moduleIndex
            ? {
                ...mod,
                topics: mod.topics.map((t, tIdx) =>
                  tIdx === topicIndex
                    ? {
                        ...t,
                        subTopics: t.subTopics.map((s, sIdx) =>
                          sIdx === subIndex ? { ...s, status: newStatus } : s
                        ),
                        // Update topic status based on all subtopics
                        status: t.subTopics
                          .map((s, i) =>
                            i === subIndex ? newStatus : s.status
                          )
                          .every((st) => st === "Completed")
                          ? "Completed"
                          : "Pending",
                      }
                    : t
                ),
              }
            : mod
        )
      );
    } catch (err) {
      console.error("Error updating subtopic status:", err);
    }
  };

  // SchemeOfWorkSection with checkboxes
  const SchemeOfWorkSection = () => {
    if (!schemeItems || schemeItems.length === 0) {
      return (
        <Typography color="text.secondary">
          No scheme of work available.
        </Typography>
      );
    }

    return (
      <Grid container spacing={3}>
        {schemeItems.map((module, moduleIndex) => (
          <Grid item xs={12} key={module._id}>
            <Card elevation={6} sx={{ borderRadius: 3, p: 2, mb: 3 }}>
              <CardContent>
                {/* Module Title */}
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  sx={{ color: "primary.main", mb: 2 }}
                >
                  {module.moduleTitle}
                </Typography>
                {module.details && (
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    📝 {module.details}
                  </Typography>
                )}
                {module.deadline && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ display: "block", mb: 2 }}
                  >
                    Deadline: {new Date(module.deadline).toLocaleDateString()}
                  </Typography>
                )}

                {/* Topics */}
                {module.topics.map((topic, tIndex) => (
                  <Card
                    key={topic._id}
                    elevation={2}
                    sx={{ borderRadius: 2, mb: 2, p: 2 }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Checkbox
                        checked={topic.status === "Completed"}
                        onChange={() => toggleTopicStatus(moduleIndex, tIndex)}
                      />
                      <Typography
                        variant="subtitle1"
                        sx={{
                          textDecoration:
                            topic.status === "Completed"
                              ? "line-through"
                              : "none",
                        }}
                      >
                        {topic.title}
                      </Typography>
                    </Box>

                    {/* Subtopics */}
                    <Divider sx={{ my: 1 }} />
                    {topic.subTopics.length > 0 ? (
                      topic.subTopics.map((sub, sIndex) => (
                        <Box
                          key={sub._id}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            ml: 4,
                            mb: 1,
                          }}
                        >
                          <Checkbox
                            checked={sub.status === "Completed"}
                            onChange={() =>
                              toggleSubTopicStatus(moduleIndex, tIndex, sIndex)
                            }
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              textDecoration:
                                sub.status === "Completed"
                                  ? "line-through"
                                  : "none",
                            }}
                          >
                            {sub.title}
                          </Typography>
                        </Box>
                      ))
                    ) : (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ ml: 4 }}
                      >
                        No subtopics
                      </Typography>
                    )}

                    {/* Status Badge */}
                    <Box sx={{ mt: 1 }}>
                      <StatusBadge status={topic?.status} />
                    </Box>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  return (
    <>
      {subloading ? (
        <div>Loading...</div>
      ) : (
        <Box sx={{ width: "100%", typography: "body1" }}>
          <TabContext value={value}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <TabList
                onChange={handleChange}
                sx={{
                  position: "fixed",
                  width: "100%",
                  bgcolor: "background.paper",
                  zIndex: 1,
                }}
              >
                <Tab label="Scheme of Work" value="1" />
              </TabList>
            </Box>
            <Container sx={{ marginTop: "3rem", marginBottom: "4rem" }}>
              <TabPanel value="1">
                <SchemeOfWorkSection />
              </TabPanel>
            </Container>
          </TabContext>
        </Box>
      )}
    </>
  );
};

export default TeacherViewSubject;
