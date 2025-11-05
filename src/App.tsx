import { useRef } from "react";
import { useFaceDetection } from "./hooks/useFaceDetection";
import { useHandDetection } from "./hooks/useHandDetection";
import { useWebcam } from "./hooks/useWebcam";
import { useDetection } from "./hooks/useDetection";
import { VideoView } from "./components/VideoView";
import { ErrorMessage } from "./components/ErrorMessage";
import { LoadingMessage } from "./components/LoadingMessage";
import { MetricsDisplay } from "./components/MetricsDisplay";

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { videoRef, error: webcamError } = useWebcam();
  const {
    faceDetector,
    modelLoaded: faceModelLoaded,
    error: faceError,
  } = useFaceDetection();
  const { handDetector, modelLoaded: handModelLoaded } = useHandDetection();
  const { metrics, handMetrics } = useDetection({
    videoRef,
    canvasRef,
    faceDetector,
    handDetector,
    faceModelLoaded,
    handModelLoaded,
  });

  const error = webcamError || faceError;

  return (
    <div className="container">
      <VideoView videoRef={videoRef} canvasRef={canvasRef} />
      {error && <ErrorMessage message={error} />}
      {!faceModelLoaded && !error && <LoadingMessage />}
      <MetricsDisplay
        metrics={metrics}
        handMetrics={handMetrics}
        modelLoaded={faceModelLoaded}
      />
    </div>
  );
}

export default App;
