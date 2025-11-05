export function LoadingMessage() {
  return (
    <div
      className="error-message"
      style={{ background: "rgba(0, 150, 255, 0.8)" }}
    >
      <div>Loading face detection models...</div>
      <div style={{ marginTop: "10px", fontSize: "12px", opacity: 0.8 }}>
        This may take a moment as models download from the internet
      </div>
      <div style={{ marginTop: "5px", fontSize: "11px", opacity: 0.7 }}>
        Check console for progress
      </div>
    </div>
  );
}

