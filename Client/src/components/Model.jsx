import axios from "axios";

// Send text prompt
export const generateText = async (prompt) => {
  const res = await axios.post("/api/chatbot/text", { message: prompt });
  return res.data.reply;
};

// Send image file
export const generateImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await axios.post("/api/chatbot/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data.reply;
};
