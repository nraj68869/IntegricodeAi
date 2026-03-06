import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import * as faceapi from 'face-api.js';
import Editor from "@monaco-editor/react";

function Exam({ user }) {
  // --- 1. State Management ---
  const [examStarted, setExamStarted] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [warning, setWarning] = useState("");
  const [language, setLanguage] = useState("javascript");
  
  // --- 2. Refs for Persistent Tracking (Anti-Cheat Counters) ---
  const videoRef = useRef(null);
  const faceCounter = useRef(0);
  const tabCounter = useRef(0);
  const editorRef = useRef(null); // Reference for the Monaco Editor

  // --- 3. Initial Boot: Load AI Models ---
  useEffect(() => {
    const loadModels = async () => {
      // Fetching pre-trained AI weights from the web
      const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
      console.log("✅ AI Security Systems Initialized");
    };
    loadModels();
  }, []);

  // --- 4. Centralized Violation Logger (Sends data to MongoDB) ---
  const logViolation = async (type) => {
    try {
      await axios.post('http://localhost:5000/api/log-violation', {
        studentId: `${user.name} (${user.studentId})`,
        type: type
      });
      console.log(`📡 Logged: ${type}`);
    } catch (err) {
      console.error("❌ Critical: Server offline. Failed to log violation.");
    }
  };

  // --- 5. Security Guard: Tab Switching & Environment Lockdown ---
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.hidden && examStarted) {
        tabCounter.current += 1;
        if (tabCounter.current < 3) {
          alert(`⚠️ WARNING (${tabCounter.current}/3): Tab switch detected! Next attempt will end the exam.`);
          logViolation(`TAB_SWITCH_ATTEMPT_${tabCounter.current}`);
        } else {
          await logViolation("TAB_SWITCH_FINAL_DISQUALIFIED");
          alert("⛔ Exam Terminated: Too many tab-switching violations.");
          window.location.reload(); // Hard reset
        }
      }
    };

    const preventActions = (e) => {
      if (examStarted) {
        e.preventDefault();
        setWarning("⚠️ SECURITY ALERT: Right-click and Copy-Paste are blocked.");
        setTimeout(() => setWarning(""), 4000);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("contextmenu", preventActions);
    document.addEventListener("copy", preventActions);
    document.addEventListener("paste", preventActions);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("contextmenu", preventActions);
      document.removeEventListener("copy", preventActions);
      document.removeEventListener("paste", preventActions);
    };
  }, [examStarted]);

  // --- 6. The AI Proctoring Engine (Runs in background) ---
  const runAI = async () => {
    if (videoRef.current && examStarted) {
      const detections = await faceapi.detectAllFaces(
        videoRef.current, 
        new faceapi.TinyFaceDetectorOptions()
      );

      // Detection Logic: No face
      if (detections.length === 0) {
        faceCounter.current += 1;
        if (faceCounter.current === 3) setWarning("⚠️ WARNING: No face detected. Return to frame.");
        if (faceCounter.current >= 5) logViolation("FACE_LOST_PERSISTENT");
      } 
      // Detection Logic: Multiple people
      else if (detections.length > 1) {
        setWarning("⛔ CRITICAL: Multiple people detected in frame!");
        logViolation("MULTIPLE_FACES_DETECTED");
      } 
      else {
        faceCounter.current = 0;
        setWarning("");
      }
    }
  };

  // Trigger AI loop every 3 seconds
  useEffect(() => {
    let interval;
    if (examStarted && modelsLoaded) {
      interval = setInterval(runAI, 3000);
    }
    return () => clearInterval(interval);
  }, [examStarted, modelsLoaded]);

  // --- 7. Start Exam Trigger ---
  const startExam = async () => {
    if (!modelsLoaded) return alert("Please wait... AI models are still loading.");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
      
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      setExamStarted(true);
    } catch (err) {
      alert("Hardware error: Camera access is required to proceed.");
    }
  };

  function handleEditorDidMount(editor) {
    editorRef.current = editor;
  }

  return (
    <div style={{ textAlign: 'center', marginTop: '30px', fontFamily: 'Segoe UI, Arial', color: '#1e293b' }}>
      <h1>IntegriCode AI: Production Terminal</h1>
      <p>Candidate: <strong>{user.name}</strong> | ID: <strong>{user.studentId}</strong></p>

      {!examStarted ? (
        <div style={{ marginTop: '50px', padding: '30px', background: '#f1f5f9', borderRadius: '15px', display: 'inline-block' }}>
          <p style={{ fontWeight: 'bold' }}>{modelsLoaded ? "🟢 Security Systems Ready" : "🟡 Calibrating AI..."}</p>
          <button onClick={startExam} disabled={!modelsLoaded} style={{ padding: '15px 40px', backgroundColor: modelsLoaded ? '#2563eb' : '#94a3b8', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}>
            Enter Secure Session
          </button>
        </div>
      ) : (
        <div style={{ position: 'relative', width: '95%', margin: 'auto' }}>
          
          {/* Persistent Video Overlay */}
          <video ref={videoRef} autoPlay muted style={{ position: 'fixed', bottom: '20px', right: '20px', width: '220px', borderRadius: '12px', border: '4px solid #2563eb', zIndex: 100, boxShadow: '0 8px 30px rgba(0,0,0,0.3)' }} />
          
          {/* Warning Message Bar */}
          {warning && (
            <div style={{ position: 'fixed', top: '10px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#fee2e2', color: '#991b1b', padding: '15px 30px', borderRadius: '8px', border: '2px solid #ef4444', fontWeight: 'bold', zIndex: 1000 }}>
              {warning}
            </div>
          )}

          {/* Monaco Coding Interface */}
          <div style={{ textAlign: 'left', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
            <div style={{ padding: '15px 25px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
              <h3 style={{ margin: 0, color: '#334155' }}>Coding Terminal</h3>
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                style={{ padding: '8px 15px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value="javascript">JavaScript</option>
                <option value="cpp">C++</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
              </select>
            </div>

            <div style={{ padding: '20px 25px' }}>
              <p style={{ fontSize: '16px', color: '#475569' }}>
                <strong>Task:</strong> Create a function that determines if a string is a palindrome. Your code must be efficient.
              </p>
              
              <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                <Editor
                  height="450px"
                  language={language}
                  theme="vs-dark"
                  defaultValue="// Start coding here..."
                  onMount={handleEditorDidMount}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 15,
                    contextmenu: false, // Monaco's internal anti-cheat
                    quickSuggestions: true,
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>

              <div style={{ textAlign: 'right', marginTop: '20px' }}>
                <button 
                  onClick={() => { if (window.confirm("Submit your solution?")) window.location.reload(); }} 
                  style={{ backgroundColor: '#10b981', color: 'white', padding: '12px 30px', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Final Submission
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Exam;