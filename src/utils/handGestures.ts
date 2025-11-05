export function detectGesture(landmarks: any[]): string {
  if (!landmarks || landmarks.length < 21) return "Unknown";

  // Get key points (MediaPipe Hands has 21 landmarks)
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];

  // Check if fingers are extended (tip above MCP joint)
  const thumbExtended = thumbTip.y < thumbMcp.y;
  const indexExtended = indexTip.y < indexMcp.y;
  const middleExtended = middleTip.y < middleMcp.y;
  const ringExtended = ringTip.y < ringMcp.y;
  const pinkyExtended = pinkyTip.y < pinkyMcp.y;

  const extendedCount = [
    thumbExtended,
    indexExtended,
    middleExtended,
    ringExtended,
    pinkyExtended,
  ].filter(Boolean).length;

  // Detect gestures
  if (extendedCount === 5) return "Open Hand";
  if (extendedCount === 0) return "Fist";
  if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended)
    return "Pointing";
  if (indexExtended && middleExtended && !ringExtended && !pinkyExtended)
    return "Peace";
  if (extendedCount === 4 && !thumbExtended) return "Four Fingers";
  if (
    thumbExtended &&
    indexExtended &&
    middleExtended &&
    ringExtended &&
    !pinkyExtended
  )
    return "Thumbs Up";
  if (
    indexExtended &&
    middleExtended &&
    ringExtended &&
    pinkyExtended &&
    !thumbExtended
  )
    return "Four";
  return `Fingers: ${extendedCount}`;
}
