interface VideoViewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

export function VideoView({ videoRef, canvasRef }: VideoViewProps) {
  return (
    <>
      <video
        ref={videoRef}
        id="webcam"
        autoPlay
        playsInline
        muted
        className="webcam-video"
        // Optimize for smooth playback
        preload="auto"
        style={{
          transform: "translateZ(0)",
          WebkitTransform: "translateZ(0)",
        }}
      />
      <canvas ref={canvasRef} className="landmarks-canvas" />
    </>
  );
}
