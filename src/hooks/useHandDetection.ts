import { useEffect, useRef, useState } from "react";
import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";

export function useHandDetection() {
  const [modelLoaded, setHandModelLoaded] = useState(false);
  const handDetectorRef = useRef<handPoseDetection.HandDetector | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadHandModel() {
      try {
        console.log("🔄 Loading hand pose detection model...");

        // Load MediaPipe Hands model
        const detector = await handPoseDetection.createDetector(
          handPoseDetection.SupportedModels.MediaPipeHands,
          {
            runtime: "tfjs",
            modelType: "full", // Use full model for better accuracy
            maxHands: 2,
          }
        );

        if (!isMounted) {
          console.log("⚠️ Component unmounted, discarding hand detector");
          return;
        }

        handDetectorRef.current = detector;
        setHandModelLoaded(true);
        console.log("✅ Hand pose detection model loaded successfully");
      } catch (err) {
        if (!isMounted) return;
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        console.error("❌ Error loading hand pose detection model:", err);
        console.error("Error details:", {
          name: err instanceof Error ? err.name : "Unknown",
          message: errorMessage,
        });
        // Don't set error state - hand detection is optional
        console.warn("Hand detection will be disabled");
      }
    }

    loadHandModel();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    handDetector: handDetectorRef.current,
    modelLoaded,
  };
}

