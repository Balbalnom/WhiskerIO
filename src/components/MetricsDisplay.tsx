import type { FaceMetrics, HandMetrics } from "../types";

interface MetricsDisplayProps {
  readonly metrics: FaceMetrics | null;
  readonly handMetrics: HandMetrics | null;
  readonly modelLoaded: boolean;
}

export function MetricsDisplay({
  metrics,
  handMetrics,
  modelLoaded,
}: MetricsDisplayProps) {
  // Always render the container with fixed structure to prevent layout shift
  const hasContent = metrics || handMetrics;

  if (hasContent) {
    return (
      <div className="metrics-display">
        {metrics && (
          <>
            <div
              style={{
                fontWeight: "bold",
                marginBottom: "8px",
                borderBottom: "1px solid rgba(255,255,255,0.3)",
                paddingBottom: "8px",
              }}
            >
              Facial Expression Metrics
            </div>
            <div>Head Tilt X: {metrics.headTiltX}°</div>
            <div>Head Tilt Y: {metrics.headTiltY}°</div>
            <div
              style={{
                color: metrics.mouthOpenRatio > 0.15 ? "#00ff00" : "inherit",
                fontWeight: metrics.mouthOpenRatio > 0.15 ? "bold" : "normal",
              }}
            >
              Mouth Open: {metrics.mouthOpenRatio.toFixed(3)}
              {metrics.mouthOpenRatio > 0.15 && " 😮"}
            </div>
            <div
              style={{
                color: metrics.smileIntensity > 0.3 ? "#ffff00" : "inherit",
                fontWeight: metrics.smileIntensity > 0.3 ? "bold" : "normal",
              }}
            >
              Smile: {metrics.smileIntensity.toFixed(3)}
              {metrics.smileIntensity > 0.3 && " 😊"}
              {metrics.smileIntensity > 0.7 && " 😄"}
            </div>
            {handMetrics && (
              <div
                style={{
                  marginTop: "15px",
                  borderTop: "1px solid rgba(255,255,255,0.3)",
                  paddingTop: "8px",
                }}
              ></div>
            )}
          </>
        )}
        {handMetrics && (
          <>
            <div
              style={{
                fontWeight: "bold",
                marginBottom: "8px",
                borderBottom: "1px solid rgba(255,255,255,0.3)",
                paddingBottom: "8px",
                marginTop: metrics ? "8px" : "0",
              }}
            >
              Hand Motion Metrics
            </div>
            <div
              style={{
                color: handMetrics.leftHandVisible ? "#ff6b6b" : "#666",
              }}
            >
              Left Hand: {handMetrics.leftHandVisible ? "👋" : "❌"} (
              {handMetrics.leftHandLandmarks} pts)
            </div>
            <div
              style={{
                color: handMetrics.rightHandVisible ? "#4ecdc4" : "#666",
              }}
            >
              Right Hand: {handMetrics.rightHandVisible ? "👋" : "❌"} (
              {handMetrics.rightHandLandmarks} pts)
            </div>
            <div
              style={{
                color: "#ffd93d",
                fontWeight: "bold",
                marginTop: "5px",
              }}
            >
              Gesture: {handMetrics.gesture} ✋
            </div>
          </>
        )}
      </div>
    );
  }

  if (modelLoaded) {
    return (
      <div
        className="metrics-display"
        style={{ background: "rgba(255, 165, 0, 0.8)" }}
      >
        <div>Face detection active</div>
        <div>Waiting for face...</div>
        <div style={{ fontSize: "12px", marginTop: "8px", opacity: 0.8 }}>
          Tips:
          <br />• Center your face
          <br />• Ensure good lighting
          <br />• Face the camera directly
        </div>
      </div>
    );
  }

  return null;
}
