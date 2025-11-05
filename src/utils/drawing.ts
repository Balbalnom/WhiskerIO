import type { Keypoint } from "../types";

export function drawFaceLandmarks(
  ctx: CanvasRenderingContext2D,
  landmarks: Keypoint[]
) {
  // Draw all face landmarks
  ctx.strokeStyle = "#00ff00";
  ctx.fillStyle = "#00ff00";
  ctx.lineWidth = 2;

  for (const landmark of landmarks) {
    if (landmark.x !== undefined && landmark.y !== undefined) {
      ctx.beginPath();
      ctx.arc(landmark.x, landmark.y, 2, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  // Draw face outline (simplified - connecting key points)
  ctx.strokeStyle = "#00ffff";
  ctx.lineWidth = 2;
  const faceOutline = [
    10, 151, 337, 175, 366, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149,
    150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10,
  ];
  ctx.beginPath();
  for (let i = 0; i < faceOutline.length; i++) {
    const idx = faceOutline[i];
    const point = landmarks[idx];
    if (point?.x !== undefined && point?.y !== undefined) {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
  }
  ctx.stroke();

  // Draw eye connections for better visibility
  ctx.strokeStyle = "#ff00ff";
  ctx.lineWidth = 1;
  // Left eye outline
  const leftEyePoints = [33, 7, 163, 144, 145, 153, 154, 155, 133, 33];
  ctx.beginPath();
  for (let i = 0; i < leftEyePoints.length; i++) {
    const point = landmarks[leftEyePoints[i]];
    if (point?.x !== undefined && point?.y !== undefined) {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
  }
  ctx.stroke();

  // Right eye outline
  const rightEyePoints = [263, 249, 390, 373, 374, 380, 381, 382, 362, 263];
  ctx.beginPath();
  for (let i = 0; i < rightEyePoints.length; i++) {
    const point = landmarks[rightEyePoints[i]];
    if (point?.x !== undefined && point?.y !== undefined) {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
  }
  ctx.stroke();

  // Draw mouth outline
  ctx.strokeStyle = "#ffff00";
  ctx.lineWidth = 2;
  const mouthPoints = [
    61, 146, 91, 181, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318, 61,
  ];
  ctx.beginPath();
  for (let i = 0; i < mouthPoints.length; i++) {
    const point = landmarks[mouthPoints[i]];
    if (point?.x !== undefined && point?.y !== undefined) {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    }
  }
  ctx.stroke();
}

export function drawHandLandmarks(ctx: CanvasRenderingContext2D, hands: any[]) {
  // Draw hand landmarks in different colors
  const colors = ["#ff6b6b", "#4ecdc4"]; // Red for first hand, Cyan for second

  for (const hand of hands) {
    const landmarks = hand.keypoints;
    const color = colors[hands.indexOf(hand) % colors.length];

    // Draw all landmarks
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    for (const landmark of landmarks) {
      ctx.beginPath();
      ctx.arc(landmark.x, landmark.y, 3, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Draw hand connections
    ctx.lineWidth = 2;

    // Thumb
    const thumbConnections = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ];
    // Index finger
    const indexConnections = [
      [0, 5],
      [5, 6],
      [6, 7],
      [7, 8],
    ];
    // Middle finger
    const middleConnections = [
      [0, 9],
      [9, 10],
      [10, 11],
      [11, 12],
    ];
    // Ring finger
    const ringConnections = [
      [0, 13],
      [13, 14],
      [14, 15],
      [15, 16],
    ];
    // Pinky
    const pinkyConnections = [
      [0, 17],
      [17, 18],
      [18, 19],
      [19, 20],
    ];

    const allConnections = [
      ...thumbConnections,
      ...indexConnections,
      ...middleConnections,
      ...ringConnections,
      ...pinkyConnections,
      [5, 9],
      [9, 13],
      [13, 17], // Palm connections
    ];

    ctx.beginPath();
    for (const [start, end] of allConnections) {
      if (landmarks[start] && landmarks[end]) {
        ctx.moveTo(landmarks[start].x, landmarks[start].y);
        ctx.lineTo(landmarks[end].x, landmarks[end].y);
      }
    }
    ctx.stroke();
  }
}
