import { useEffect, useRef, useState } from "react";
import * as faceLandmarksDetection from "@tensorflow-models/face-landmarks-detection";
import type { FaceMetrics, HandMetrics } from "../types";
import { calculateFaceMetrics } from "../utils/faceMetrics";
import { detectGesture } from "../utils/handGestures";
import { drawFaceLandmarks, drawHandLandmarks } from "../utils/drawing";

interface UseDetectionProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  faceDetector: faceLandmarksDetection.FaceLandmarksDetector | null;
  handDetector: any;
  faceModelLoaded: boolean;
  handModelLoaded: boolean;
}

export function useDetection({
  videoRef,
  canvasRef,
  faceDetector,
  handDetector,
  faceModelLoaded,
  handModelLoaded,
}: UseDetectionProps) {
  const animationFrameRef = useRef<number | null>(null);
  const [metrics, setMetrics] = useState<FaceMetrics | null>(null);
  const [handMetrics, setHandMetrics] = useState<HandMetrics | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !faceModelLoaded || !faceDetector) {
      return;
    }

    console.log("✅ All requirements met, starting detection...");

    let isMounted = true;
    let detectionRunning = false;
    let frameCount = 0;
    let consecutiveNoHandsCount = 0;

    async function detectFaces() {
      if (!isMounted || !video || !canvas) {
        detectionRunning = false;
        return;
      }

      // Prevent multiple simultaneous detections
      if (detectionRunning) {
        animationFrameRef.current = requestAnimationFrame(detectFaces);
        return;
      }

      frameCount++;

      // Wait for video to have enough data
      if (
        video.readyState >= video.HAVE_METADATA &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        const ctx = canvas.getContext("2d", {
          willReadFrequently: false, // Optimize for drawing performance
          alpha: true, // Enable transparency for overlay
        });
        if (!ctx) {
          animationFrameRef.current = requestAnimationFrame(detectFaces);
          return;
        }

        // Set canvas size to match video's actual dimensions
        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;

        if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
          canvas.width = videoWidth;
          canvas.height = videoHeight;
          console.log("Canvas resized to:", videoWidth, "x", videoHeight);
        }

        detectionRunning = true;

        try {
          // Ensure video is actually playing
          if (
            video.paused ||
            video.videoWidth === 0 ||
            video.videoHeight === 0
          ) {
            detectionRunning = false;
            if (frameCount % 30 === 0) {
              console.log("Video not ready for detection:", {
                paused: video.paused,
                videoWidth: video.videoWidth,
                videoHeight: video.videoHeight,
              });
            }
            animationFrameRef.current = requestAnimationFrame(detectFaces);
            return;
          }

          const startTime = performance.now();

          // Clear canvas first (but don't draw video - let video element play naturally)
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Create an off-screen canvas for detection to avoid affecting display
          const detectionCanvas = document.createElement("canvas");
          detectionCanvas.width = video.videoWidth;
          detectionCanvas.height = video.videoHeight;
          const detectionCtx = detectionCanvas.getContext("2d");
          if (!detectionCtx) {
            detectionRunning = false;
            animationFrameRef.current = requestAnimationFrame(detectFaces);
            return;
          }

          // Capture current video frame to off-screen canvas for detection
          detectionCtx.drawImage(
            video,
            0,
            0,
            video.videoWidth,
            video.videoHeight
          );

          // Detect face with landmarks using TensorFlow.js
          let faces: faceLandmarksDetection.Face[] = [];
          if (faceDetector) {
            try {
              // Use off-screen canvas for detection (doesn't affect display)
              faces = await faceDetector.estimateFaces(detectionCanvas, {
                flipHorizontal: false,
                staticImageMode: false, // Use tracking mode for better performance
              });

              // Only try flipHorizontal if no faces found and it's been a while
              if (faces.length === 0 && frameCount % 30 === 0) {
                faces = await faceDetector.estimateFaces(detectionCanvas, {
                  flipHorizontal: true,
                  staticImageMode: true,
                });
              }

              if (frameCount <= 5 || frameCount % 60 === 0) {
                console.log("Face detection result:", {
                  facesFound: faces.length,
                  videoWidth: video.videoWidth,
                  videoHeight: video.videoHeight,
                });
              }
            } catch (faceErr) {
              console.error("Face detection error:", faceErr);
            }
          }

          // Detect hands if model is loaded (only every 2nd frame for performance)
          let hands: any[] = [];
          let handDetectionRan = false;
          if (handModelLoaded && handDetector && frameCount % 2 === 0) {
            try {
              hands = await handDetector.estimateHands(video);
              handDetectionRan = true;
            } catch (error) {
              console.warn("Hand detection error:", error);
              handDetectionRan = true;
            }
          }

          const detectionTime = performance.now() - startTime;

          detectionRunning = false;

          if (!isMounted) return;

          // Reduce logging frequency to improve performance
          if (frameCount % 60 === 0) {
            console.log(
              `Detection completed in ${detectionTime.toFixed(2)}ms, found ${
                faces.length
              } face(s) and ${hands.length} hand(s)`
            );
          }

          // Draw face landmarks
          if (faces.length > 0) {
            const face = faces[0];

            if (face.keypoints && face.keypoints.length > 0) {
              drawFaceLandmarks(ctx, face.keypoints);

              // Calculate and set metrics (only update when face is detected)
              const calculatedMetrics = calculateFaceMetrics(face);
              setMetrics(calculatedMetrics);

              // Reduce logging frequency
              if (frameCount % 60 === 0) {
                console.log(
                  `✅ Face detected! Landmarks: ${face.keypoints.length}`
                );
                console.log("Metrics:", calculatedMetrics);
              }
            }
          } else {
            setMetrics(null);
          }

          // Draw hand landmarks and calculate hand metrics
          if (hands.length > 0) {
            drawHandLandmarks(ctx, hands);

            // Reset counter when hands are detected
            consecutiveNoHandsCount = 0;

            // Calculate hand metrics
            const leftHand = hands.find((h: any) => h.handedness === "Left");
            const rightHand = hands.find((h: any) => h.handedness === "Right");

            const gestures = hands.map((h: any) => detectGesture(h.keypoints));
            const primaryGesture = gestures[0] || "Unknown";

            setHandMetrics({
              leftHandVisible: !!leftHand,
              rightHandVisible: !!rightHand,
              leftHandLandmarks: leftHand?.keypoints?.length || 0,
              rightHandLandmarks: rightHand?.keypoints?.length || 0,
              gesture: primaryGesture,
            });
          } else if (handDetectionRan) {
            // Only increment counter and clear metrics when hand detection actually ran
            // This prevents blinking when hands are temporarily not detected
            consecutiveNoHandsCount++;
            // Clear after 5 consecutive detection cycles without hands
            // Since hand detection runs every 2 frames, this is ~10 frames = ~0.3 seconds at 30fps
            if (consecutiveNoHandsCount >= 5) {
              setHandMetrics(null);
            }
          }
        } catch (err) {
          detectionRunning = false;
          console.error("❌ Error detecting faces:", err);
        }
      } else {
        // Video not ready yet - reduce logging
        if (frameCount % 60 === 0) {
          console.log("⏳ Waiting for video to be ready...", {
            readyState: video.readyState,
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight,
          });
        }
      }

      // Continue detection loop
      animationFrameRef.current = requestAnimationFrame(detectFaces);
    }

    // Wait for video to be ready before starting detection
    const startDetection = () => {
      console.log("Attempting to start detection:", {
        readyState: video.readyState,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
      });

      if (video.readyState >= video.HAVE_METADATA && video.videoWidth > 0) {
        console.log("✅ Starting face detection loop");
        detectFaces();
      } else {
        console.log("⏳ Waiting for video metadata...");
        video.addEventListener("loadedmetadata", startDetection, {
          once: true,
        });
        video.addEventListener("canplay", startDetection, {
          once: true,
        });
      }
    };

    // Start detection when video is ready
    if (video.readyState >= video.HAVE_METADATA) {
      startDetection();
    } else {
      video.addEventListener("loadedmetadata", startDetection, { once: true });
      video.addEventListener("canplay", startDetection, { once: true });
    }

    return () => {
      isMounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [
    videoRef,
    canvasRef,
    faceDetector,
    handDetector,
    faceModelLoaded,
    handModelLoaded,
  ]);

  return {
    metrics,
    handMetrics,
  };
}
