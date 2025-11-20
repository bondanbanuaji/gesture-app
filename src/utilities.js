// Finger joint connections for drawing
const fingerJoints = {
  thumb: [0, 1, 2, 3, 4],
  indexFinger: [0, 5, 6, 7, 8],
  middleFinger: [0, 9, 10, 11, 12],
  ringFinger: [0, 13, 14, 15, 16],
  pinky: [0, 17, 18, 19, 20],
};

// Finger colors for better visualization
const fingerColors = {
  thumb: '#FF6B6B',
  indexFinger: '#4ECDC4',
  middleFinger: '#45B7D1',
  ringFinger: '#96CEB4',
  pinky: '#FFEAA7'
};

// Drawing function with enhanced visualization
export const drawHand = (predictions, ctx) => {
  if (predictions.length > 0) {
    predictions.forEach((prediction) => {
      const landmarks = prediction.landmarks;

      // Draw connections between joints
      Object.keys(fingerJoints).forEach((finger, fingerIndex) => {
        const joints = fingerJoints[finger];
        const color = fingerColors[Object.keys(fingerColors)[fingerIndex]];

        // Draw finger segments
        for (let k = 0; k < joints.length - 1; k++) {
          const firstJointIndex = joints[k];
          const secondJointIndex = joints[k + 1];

          // Draw connection line
          ctx.beginPath();
          ctx.moveTo(landmarks[firstJointIndex][0], landmarks[firstJointIndex][1]);
          ctx.lineTo(landmarks[secondJointIndex][0], landmarks[secondJointIndex][1]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      });

      // Draw palm connections (between fingers)
      const palmConnections = [
        [0, 5],  // thumb to index
        [5, 9],  // index to middle
        [9, 13], // middle to ring
        [13, 17], // ring to pinky
        [0, 17]  // thumb to pinky (across palm)
      ];

      palmConnections.forEach(([start, end]) => {
        ctx.beginPath();
        ctx.moveTo(landmarks[start][0], landmarks[start][1]);
        ctx.lineTo(landmarks[end][0], landmarks[end][1]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 3;
        ctx.stroke();
      });

      // Draw joints with different colors
      for (let i = 0; i < landmarks.length; i++) {
        const [x, y] = landmarks[i];

        // Different colors for different types of joints
        let jointColor = '#FFFFFF'; // default white

        if (i % 4 === 0) {
          // Joint at base of finger (more important)
          jointColor = '#FFD93D'; // yellow
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, 2 * Math.PI);
          ctx.fillStyle = jointColor;
          ctx.fill();
          ctx.strokeStyle = '#FFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          // Other joints
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, 2 * Math.PI);
          ctx.fillStyle = jointColor;
          ctx.fill();
        }
      }
    });
  }
};