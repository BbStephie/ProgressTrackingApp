import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import "./Chatbot.css"; 

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    multiple: false,
    onDrop: async (files) => {
      if (files.length === 0) return;
      
      setIsLoading(true);
      try {
        const formData = new FormData();
        formData.append("image", files[0]);

        // Add user message showing they uploaded an image
        setMessages((prev) => [...prev, { 
          type: "user", 
          text: `📸 Uploaded image: ${files[0].name}`,
          timestamp: new Date().toISOString()
        }]);

        const response = await axios.post("http://localhost:5000/api/chatbot/image", formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        setMessages((prev) => [...prev, { 
          type: "bot", 
          text: response.data.reply,
          timestamp: new Date().toISOString()
        }]);
      } catch (error) {
        console.error("Image upload error:", error);
        setMessages((prev) => [...prev, { 
          type: "bot", 
          text: "Sorry, I couldn't process that image. Please try again.",
          timestamp: new Date().toISOString(),
          isError: true
        }]);
      } finally {
        setIsLoading(false);
      }
    },
  });

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setInput("");
    setIsLoading(true);

    // Add user message immediately
    setMessages((prev) => [...prev, { 
      type: "user", 
      text: userMessage,
      timestamp: new Date().toISOString()
    }]);

    try {
      const response = await axios.post("http://localhost:5000/api/chatbot/text", { 
        message: userMessage 
      });
      
      setMessages((prev) => [...prev, { 
        type: "bot", 
        text: response.data.reply,
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      console.error("Message send error:", error);
      setMessages((prev) => [...prev, { 
        type: "bot", 
        text: "Sorry, I'm having trouble responding right now. Please try again.",
        timestamp: new Date().toISOString(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h3>🤖 AI Assistant</h3>
        <button onClick={clearChat} className="clear-btn">
          Clear Chat
        </button>
      </div>
      
      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-message">
            <p>👋 Hello! I'm your AI assistant. You can :</p>
            <ul>
              <li>Ask me questions</li>
              <li>Upload images </li>
              <li>Get help with various topics</li>
            </ul>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`message ${msg.type === "user" ? "user-message" : "bot-message"} ${msg.isError ? "error-message" : ""}`}
          >
            <div className="message-content">
              {msg.text}
            </div>
            <div className="message-timestamp">
              {new Date(msg.timestamp).toLocaleTimeString()}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="message bot-message loading">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="input-container">
        <div className="text-input-section">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message here... (Press Enter to send)"
            disabled={isLoading}
            rows={1}
          />
          <button 
            onClick={sendMessage} 
            disabled={isLoading || !input.trim()}
            className="send-btn"
          >
            {isLoading ? "..." : "Send"}
          </button>
        </div>
        
        <div 
          {...getRootProps()} 
          className={`dropzone ${isDragActive ? "active" : ""} ${isLoading ? "disabled" : ""}`}
        >
          <input {...getInputProps()} disabled={isLoading} />
          {isDragActive ? (
            <p>📤 Drop your image here...</p>
          ) : (
            <p>📷 Drag & drop an image, or click to select</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chatbot;