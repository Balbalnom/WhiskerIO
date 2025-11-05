import type { Face } from "../types";

export function calculateFaceMetrics(face: Face) {
  const landmarks = face.keypoints;

  // MediaPipe FaceMesh has 468 landmarks (478 with refineLandmarks)
  // Key indices for calculations:
  // - Forehead center: 10
  // - Chin: 175
  // - Left eye corner: 33
  // - Right eye corner: 263
  // - Left mouth corner: 61
  // - Right mouth corner: 291
  // - Upper lip top: 13
  // - Lower lip bottom: 14
  // - Upper lip bottom: 12
  // - Lower lip top: 15
  // - Nose tip: 4 or 168

  const forehead = landmarks[10];
  const chin = landmarks[175];
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];
  const leftMouth = landmarks[61];
  const rightMouth = landmarks[291];
  const upperLipTop = landmarks[13];
  const lowerLipBottom = landmarks[14];
  const upperLipBottom = landmarks[12] || landmarks[13];
  const lowerLipTop = landmarks[15] || landmarks[14];
  const noseTip = landmarks[4] || landmarks[168];

  // Calculate head tilt (rotation around X and Y axes)
  // Head tilt X: tilt up/down (pitch) - based on forehead-chin vertical distance
  const faceHeight = Math.abs(chin.y - forehead.y);
  const eyeCenterY = (leftEye.y + rightEye.y) / 2;
  const headTiltX =
    faceHeight > 0 ? ((eyeCenterY - chin.y) / faceHeight) * 180 : 0;

  // Head tilt Y: tilt left/right (yaw) - based on eye positions
  const eyeDistance = Math.abs(rightEye.x - leftEye.x);
  const eyeCenterX = (leftEye.x + rightEye.x) / 2;
  const faceCenterX = (leftMouth.x + rightMouth.x) / 2;
  const headTiltY =
    eyeDistance > 0 ? ((faceCenterX - eyeCenterX) / eyeDistance) * 90 : 0;

  // Mouth Aspect Ratio (MAR) - used for detecting mouth open/closed
  const mouthWidth = Math.sqrt(
    Math.pow(rightMouth.x - leftMouth.x, 2) +
      Math.pow(rightMouth.y - leftMouth.y, 2)
  );

  // Use multiple points for better accuracy
  const upperLipMidY = (upperLipTop.y + upperLipBottom.y) / 2;
  const lowerLipMidY = (lowerLipTop.y + lowerLipBottom.y) / 2;
  const mouthHeight = Math.abs(lowerLipMidY - upperLipMidY);

  const mouthOpenRatio = mouthWidth > 0 ? mouthHeight / mouthWidth : 0;

  // Smile intensity: Based on mouth corner movement and mouth shape
  // When smiling:
  // 1. Mouth corners move upward and outward
  // 2. Mouth width increases relative to height
  // 3. Upper lip corners rise

  // Calculate mouth corner vertical position relative to nose/face center
  const mouthCenterY = (leftMouth.y + rightMouth.y) / 2;
  const noseToMouthBaseline = Math.abs(mouthCenterY - noseTip.y);

  // Smile raises mouth corners, so we measure how much corners are above baseline
  const leftMouthRelativeY = noseTip.y - leftMouth.y; // Positive when mouth corner is higher
  const rightMouthRelativeY = noseTip.y - rightMouth.y;
  const avgMouthCornerHeight = (leftMouthRelativeY + rightMouthRelativeY) / 2;

  // Mouth width-to-height ratio (smiles have wider mouths)
  const mouthAspectRatio = mouthWidth > 0 ? mouthWidth / (mouthHeight + 1) : 0;

  // Combine factors: mouth corner elevation and width-to-height ratio
  // Normalize based on typical ranges
  const cornerElevationFactor = Math.max(
    0,
    Math.min(1, avgMouthCornerHeight / (noseToMouthBaseline * 0.3))
  );
  const widthRatioFactor = Math.max(
    0,
    Math.min(1, (mouthAspectRatio - 1.5) / 1.5)
  ); // Baseline ~1.5, smile ~3

  const smileIntensity = Math.max(
    0,
    Math.min(1, cornerElevationFactor * 0.6 + widthRatioFactor * 0.4)
  );

  return {
    headTiltX: Math.round(headTiltX * 100) / 100,
    headTiltY: Math.round(headTiltY * 100) / 100,
    mouthOpenRatio: Math.round(mouthOpenRatio * 1000) / 1000,
    smileIntensity: Math.round(smileIntensity * 1000) / 1000,
  };
}
