import { useEffect, useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import * as faceLandmarksDetection from "@tensorflow-models/face-landmarks-detection";

export function useFaceDetection() {
  const [modelLoaded, setModelLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const faceDetectorRef =
    useRef<faceLandmarksDetection.FaceLandmarksDetector | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadFaceModel() {
      try {
        console.log("🔄 Loading TensorFlow.js face landmarks model...");

        // Initialize TensorFlow.js backend (only if not already initialized)
        const currentBackend = tf.getBackend();
        if (!currentBackend) {
          await tf.setBackend("webgl");
        }
        await tf.ready();
        console.log("✅ TensorFlow.js backend initialized:", tf.getBackend());

        // Load face landmarks detection model with tfjs runtime
        const detector = await faceLandmarksDetection.createDetector(
          faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
          {
            runtime: "tfjs",
            maxFaces: 5,
            refineLandmarks: true,
          }
        );

        if (!isMounted) {
          console.log("⚠️ Component unmounted, discarding face detector");
          return;
        }

        faceDetectorRef.current = detector;
        setModelLoaded(true);
        console.log(
          "✅ TensorFlow.js face landmarks model loaded successfully"
        );
      } catch (err) {
        if (!isMounted) return;
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        console.error("❌ Error loading face landmarks model:", err);
        console.error("Error details:", {
          name: err instanceof Error ? err.name : "Unknown",
          message: errorMessage,
          stack: err instanceof Error ? err.stack : undefined,
        });
        setError(`Failed to load face detection model: ${errorMessage}`);
      }
    }

    loadFaceModel();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    faceDetector: faceDetectorRef.current,
    modelLoaded,
    error,
  };
}
