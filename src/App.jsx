// src/App.jsx
import React, { useRef, useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import * as handpose from "@tensorflow-models/handpose";
import Webcam from "react-webcam";
import { drawHand } from "./utilities";
import * as fp from "fingerpose";
import "./App.css";

function App() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [gesture, setGesture] = useState("No gesture detected");
  const [confidence, setConfidence] = useState(0);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detectedEmoji, setDetectedEmoji] = useState("👋");
  const [showTraining, setShowTraining] = useState(false);
  const [trainingGestureName, setTrainingGestureName] = useState("");
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [detectedGestures, setDetectedGestures] = useState([]);
  const [activeTab, setActiveTab] = useState("detection"); // detection or training

  // Define custom gestures
  const victoryGesture = new fp.GestureDescription('victory');
  victoryGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 1.0);
  victoryGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  victoryGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  victoryGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  victoryGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  // Pointing gesture
  const pointingGesture = new fp.GestureDescription('pointing');
  pointingGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.HalfCurl, 1.0);
  pointingGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  pointingGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.FullCurl, 0.9);
  pointingGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  pointingGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  // Thumbs up gesture
  const thumbsUpGesture = new fp.GestureDescription('thumbs_up');
  thumbsUpGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 0.9);
  thumbsUpGesture.addCurl(fp.Finger.Index, fp.FingerCurl.FullCurl, 0.9);
  thumbsUpGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.FullCurl, 0.9);
  thumbsUpGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  thumbsUpGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  // Peace sign gesture
  const peaceGesture = new fp.GestureDescription('peace');
  peaceGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.FullCurl, 1.0);
  peaceGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  peaceGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  peaceGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  peaceGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  // Rock sign gesture
  const rockGesture = new fp.GestureDescription('rock');
  rockGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 0.9);
  rockGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  rockGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  rockGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  rockGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.NoCurl, 0.9);

  // Finger count gestures
  const oneFingerGesture = new fp.GestureDescription('one');
  oneFingerGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.FullCurl, 1.0);
  oneFingerGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  oneFingerGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.FullCurl, 0.9);
  oneFingerGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  oneFingerGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  const twoFingerGesture = new fp.GestureDescription('two');
  twoFingerGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.FullCurl, 1.0);
  twoFingerGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  twoFingerGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  twoFingerGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 0.9);
  twoFingerGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  const threeFingerGesture = new fp.GestureDescription('three');
  threeFingerGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.FullCurl, 1.0);
  threeFingerGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  threeFingerGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  threeFingerGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.NoCurl, 0.9);
  threeFingerGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 0.9);

  const fourFingerGesture = new fp.GestureDescription('four');
  fourFingerGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.FullCurl, 1.0);
  fourFingerGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  fourFingerGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  fourFingerGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.NoCurl, 0.9);
  fourFingerGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.NoCurl, 0.9);

  const fiveFingerGesture = new fp.GestureDescription('five');
  fiveFingerGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 1.0);
  fiveFingerGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 0.9);
  fiveFingerGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 0.9);
  fiveFingerGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.NoCurl, 0.9);
  fiveFingerGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.NoCurl, 0.9);

  // Left and right hand gestures
  const leftGesture = new fp.GestureDescription('left');
  leftGesture.addDirection(fp.Finger.Index, fp.FingerDirection.VerticalUp, 0.7);
  leftGesture.addDirection(fp.Finger.Middle, fp.FingerDirection.VerticalUp, 0.7);
  leftGesture.addDirection(fp.Finger.Ring, fp.FingerDirection.VerticalUp, 0.7);
  leftGesture.addDirection(fp.Finger.Pinky, fp.FingerDirection.VerticalUp, 0.7);
  leftGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 0.9);

  const rightGesture = new fp.GestureDescription('right');
  rightGesture.addDirection(fp.Finger.Index, fp.FingerDirection.VerticalUp, 0.7);
  rightGesture.addDirection(fp.Finger.Middle, fp.FingerDirection.VerticalUp, 0.7);
  rightGesture.addDirection(fp.Finger.Ring, fp.FingerDirection.VerticalUp, 0.7);
  rightGesture.addDirection(fp.Finger.Pinky, fp.FingerDirection.VerticalUp, 0.7);
  rightGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 0.9);

  const allGestures = [
    victoryGesture,
    pointingGesture,
    thumbsUpGesture,
    peaceGesture,
    rockGesture,
    oneFingerGesture,
    twoFingerGesture,
    threeFingerGesture,
    fourFingerGesture,
    fiveFingerGesture,
    leftGesture,
    rightGesture
  ];

  const [trainedGestures, setTrainedGestures] = useState([]);

  const runHandpose = async () => {
    try {
      // Initialize TensorFlow backend
      await tf.setBackend('webgl');
      await tf.ready();

      const net = await handpose.load();
      console.log("Handpose model loaded.");
      setIsModelLoaded(true);
      setIsLoading(false);

      // Loop and detect hands
      const runDetection = async () => {
        await detect(net);
        requestAnimationFrame(runDetection);
      };

      runDetection();
    } catch (err) {
      console.error("Error loading handpose model:", err);
      setError("Failed to load the handpose model. Please check your browser compatibility.");
      setIsLoading(false);
    }
  };

  const detect = async (net) => {
    // Check data is available
    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4
    ) {
      // Get Video Properties
      const video = webcamRef.current.video;
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;

      // Set video width
      webcamRef.current.video.width = videoWidth;
      webcamRef.current.video.height = videoHeight;

      // Set canvas height and width
      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      // Make Detections
      const hands = await net.estimateHands(video);

      if (hands.length > 0) {
        // Combine predefined gestures with trained gestures
        const allAvailableGestures = [...allGestures, ...trainedGestures];

        if (allAvailableGestures.length > 0) {
          // Load the gesture estimator
          const GE = new fp.GestureEstimator(allAvailableGestures);

          // Estimate the gesture
          const gestureEstimation = await GE.estimate(hands[0].landmarks, 7.5); // 7.5 is the minimum confidence score

          if (gestureEstimation.gestures.length > 0) {
            // Find the gesture with the highest confidence
            const predictedGesture = gestureEstimation.gestures.reduce((p, c) =>
              (p.score > c.score) ? p : c
            );

            setGesture(predictedGesture.name.replace('_', ' ').toUpperCase());
            setConfidence(Math.round(predictedGesture.score * 100));

            // Set corresponding emoji
            const gestureEmojis = {
              'victory': '✌️',
              'pointing': '☝️',
              'thumbs_up': '👍',
              'peace': '🤞',
              'rock': '🤟',
              'one': '1️⃣',
              'two': '2️⃣',
              'three': '3️⃣',
              'four': '4️⃣',
              'five': '5️⃣',
              'left': '👈',
              'right': '👉'
            };

            setDetectedEmoji(gestureEmojis[predictedGesture.name] || '👋');

            // Add to detected gestures history
            setDetectedGestures(prev => {
              const newGestures = [predictedGesture.name, ...prev.slice(0, 4)];
              return newGestures;
            });
          } else {
            setGesture("No gesture detected");
            setConfidence(0);
            setDetectedEmoji("👋");
          }
        } else {
          setGesture("No gesture detected");
          setConfidence(0);
          setDetectedEmoji("👋");
        }

        // Draw hand landmarks
        const ctx = canvasRef.current.getContext("2d");
        drawHand(hands, ctx);
      } else {
        setGesture("No hand detected");
        setConfidence(0);
        setDetectedEmoji("👋");
      }
    }
  };

  // Function to calculate finger curl based on landmarks
  const calculateFingerCurl = (fingerLandmarks) => {
    // Calculate the angle between finger segments to determine curl
    // This is a simplified approach - real implementation would be more complex
    const [base, joint1, joint2, tip] = fingerLandmarks;

    // Calculate vectors for finger segments
    const vector1 = [joint1[0] - base[0], joint1[1] - base[1]];
    const vector2 = [joint2[0] - joint1[0], joint2[1] - joint1[1]];
    const vector3 = [tip[0] - joint2[0], tip[1] - joint2[1]];

    // Calculate angles between segments
    const angle1 = Math.acos(
      Math.max(-1, Math.min(1,
        (vector1[0] * vector2[0] + vector1[1] * vector2[1]) /
        (Math.sqrt(vector1[0]**2 + vector1[1]**2) * Math.sqrt(vector2[0]**2 + vector2[1]**2))
      ))
    );

    const angle2 = Math.acos(
      Math.max(-1, Math.min(1,
        (vector2[0] * vector3[0] + vector2[1] * vector3[1]) /
        (Math.sqrt(vector2[0]**2 + vector2[1]**2) * Math.sqrt(vector3[0]**2 + vector3[1]**2))
      ))
    );

    // Convert angles to curl value (0 = no curl, 1 = full curl)
    // The more acute the angles, the more curled the finger
    const avgAngle = (angle1 + angle2) / 2;
    const curlValue = 1 - (avgAngle / Math.PI);

    // Map to curl type based on value
    if (curlValue > 0.7) return fp.FingerCurl.FullCurl;
    if (curlValue > 0.3) return fp.FingerCurl.HalfCurl;
    return fp.FingerCurl.NoCurl;
  };

  // Function to start training a new gesture
  const startTraining = async () => {
    if (!trainingGestureName.trim()) {
      alert("Please enter a name for your gesture");
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);

    // Collect landmarks for training
    const collectedLandmarks = [];
    const targetSamples = 100; // Number of samples to collect

    // Get the handpose model to use for training
    let model;
    try {
      model = await handpose.load();
    } catch (err) {
      console.error("Failed to load handpose model for training:", err);
      setIsTraining(false);
      alert("Failed to start training. Please try again.");
      return;
    }

    const collectSamples = async () => {
      if (
        typeof webcamRef.current !== "undefined" &&
        webcamRef.current !== null &&
        webcamRef.current.video &&
        webcamRef.current.video.readyState === 4
      ) {
        const video = webcamRef.current.video;
        const hands = await model.estimateHands(video);

        if (hands.length > 0) {
          // Calculate curl for each finger based on landmarks
          const landmarks = hands[0].landmarks;

          // Group landmarks by finger
          const thumb = [landmarks[0], landmarks[1], landmarks[2], landmarks[3], landmarks[4]];
          const indexFinger = [landmarks[0], landmarks[5], landmarks[6], landmarks[7], landmarks[8]];
          const middleFinger = [landmarks[0], landmarks[9], landmarks[10], landmarks[11], landmarks[12]];
          const ringFinger = [landmarks[0], landmarks[13], landmarks[14], landmarks[15], landmarks[16]];
          const pinky = [landmarks[0], landmarks[17], landmarks[18], landmarks[19], landmarks[20]];

          const fingerCurls = {
            thumb: calculateFingerCurl(thumb),
            indexFinger: calculateFingerCurl(indexFinger),
            middleFinger: calculateFingerCurl(middleFinger),
            ringFinger: calculateFingerCurl(ringFinger),
            pinky: calculateFingerCurl(pinky)
          };

          collectedLandmarks.push({ landmarks, fingerCurls });
          const progress = Math.round((collectedLandmarks.length / targetSamples) * 100);
          setTrainingProgress(progress);

          if (collectedLandmarks.length < targetSamples) {
            setTimeout(collectSamples, 100); // Collect samples every 100ms
          } else {
            // Create gesture description from collected landmarks
            const gestureDescription = new fp.GestureDescription(trainingGestureName.toLowerCase());

            // Determine the most common curl state for each finger
            const fingerMap = {
              'thumb': fp.Finger.Thumb,
              'indexFinger': fp.Finger.Index,
              'middleFinger': fp.Finger.Middle,
              'ringFinger': fp.Finger.Ring,
              'pinky': fp.Finger.Pinky
            };

            for (const finger of ['thumb', 'indexFinger', 'middleFinger', 'ringFinger', 'pinky']) {
              // Count the occurrences of each curl type for this finger
              const curlCounts = {
                [fp.FingerCurl.NoCurl]: 0,
                [fp.FingerCurl.HalfCurl]: 0,
                [fp.FingerCurl.FullCurl]: 0
              };

              collectedLandmarks.forEach(sample => {
                curlCounts[sample.fingerCurls[finger]]++;
              });

              // Find the most common curl
              const mostCommonCurl = Object.entries(curlCounts).reduce((a, b) =>
                curlCounts[a[0]] > curlCounts[b[0]] ? a : b
              )[0];

              // Add the curl to the gesture description
              gestureDescription.addCurl(
                fingerMap[finger],
                parseInt(mostCommonCurl),
                0.8 // confidence threshold
              );
            }

            // Add the new gesture to the trained gestures
            setTrainedGestures(prev => [...prev, gestureDescription]);

            setIsTraining(false);
            setTrainingGestureName("");
            alert(`Gesture "${trainingGestureName}" has been trained successfully!`);
          }
        } else {
          setTimeout(collectSamples, 100); // Wait for hand to be detected
        }
      }
    };

    collectSamples();
  };

  useEffect(() => {
    runHandpose();
  }, []);

  const getConfidenceColor = () => {
    if (confidence > 80) return '#10B981'; // green
    if (confidence > 60) return '#F59E0B'; // yellow
    return '#EF4444'; // red
  };

  if (error) {
    return (
      <div className="app-container">
        <div className="error-container">
          <h1>Gesture Detection App</h1>
          <div className="error-message">
            <p>⚠️ {error}</p>
            <p>Please ensure your browser supports WebGL and camera access.</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="app-container">
        <div className="loading-container">
          <h1>Gesture Detection App</h1>
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading AI model...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Hand Gesture Recognition</h1>
        <p className="subtitle">Show your hand gestures to the camera</p>

        <div className="tab-container">
          <button
            className={`tab-button ${activeTab === 'detection' ? 'active' : ''}`}
            onClick={() => setActiveTab('detection')}
          >
            Gesture Detection
          </button>
          <button
            className={`tab-button ${activeTab === 'training' ? 'active' : ''}`}
            onClick={() => setActiveTab('training')}
          >
            Train New Gesture
          </button>
        </div>
      </header>

      {activeTab === 'detection' ? (
        <div className="main-content">
          <div className="camera-container">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{
                facingMode: "user",
                width: 640,
                height: 480
              }}
              className="webcam"
            />
            <canvas
              ref={canvasRef}
              className="overlay-canvas"
            />
          </div>

          <div className="gesture-info">
            <div className="gesture-display">
              <div className="emoji-display">{detectedEmoji}</div>
              <div className="gesture-name">{gesture}</div>
              <div className="confidence" style={{ color: getConfidenceColor() }}>
                Confidence: {confidence}%
              </div>
            </div>

            <div className="recent-gestures">
              <h3>Recent Gestures:</h3>
              <div className="gesture-history">
                {detectedGestures.map((g, index) => (
                  <span key={index} className="gesture-tag">
                    {g.toUpperCase()}
                  </span>
                ))}
                {detectedGestures.length === 0 && <span className="no-gestures">No gestures detected yet</span>}
              </div>
            </div>

            <div className="instructions">
              <h3>Supported Gestures:</h3>
              <ul>
                <li>✌️ Victory (V Sign)</li>
                <li>☝️ Pointing</li>
                <li>👍 Thumbs Up</li>
                <li>🤞 Peace Sign</li>
                <li>🤟 Rock Sign</li>
                <li>1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ Finger Count</li>
                <li>👈 Right Hand</li>
                <li>👉 Left Hand</li>
                {trainedGestures.map((g, i) => (
                  <li key={i}>{g.name.toUpperCase()}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="training-content">
          <div className="camera-container">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{
                facingMode: "user",
                width: 640,
                height: 480
              }}
              className="webcam"
            />
            <canvas
              ref={canvasRef}
              className="overlay-canvas"
            />
          </div>

          <div className="training-info">
            <div className="training-controls">
              <h3>Train a New Gesture</h3>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Enter gesture name"
                  value={trainingGestureName}
                  onChange={(e) => setTrainingGestureName(e.target.value)}
                  className="gesture-name-input"
                  disabled={isTraining}
                />
                <button
                  onClick={startTraining}
                  disabled={isTraining || !trainingGestureName.trim()}
                  className="train-button"
                >
                  {isTraining ? 'Training...' : 'Start Training'}
                </button>
              </div>

              {isTraining && (
                <div className="training-progress">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${trainingProgress}%` }}
                    ></div>
                  </div>
                  <p>{trainingProgress}% Complete</p>
                </div>
              )}

              <div className="training-instructions">
                <h4>How to train:</h4>
                <ol>
                  <li>Position your hand in the desired gesture</li>
                  <li>Enter a name for your gesture</li>
                  <li>Click "Start Training"</li>
                  <li>Hold the gesture steady for the duration of training</li>
                </ol>
              </div>
            </div>

            <div className="saved-gestures">
              <h3>Your Trained Gestures:</h3>
              <div className="gesture-list">
                {trainedGestures.map((g, i) => (
                  <div key={i} className="gesture-item">
                    <span className="gesture-name">{g.name.toUpperCase()}</span>
                  </div>
                ))}
                {trainedGestures.length === 0 && <p>No custom gestures trained yet</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="app-footer">
        <p>Powered by TensorFlow.js and Handpose</p>
      </footer>
    </div>
  );
}

export default App;