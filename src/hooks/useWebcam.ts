import { useEffect, useRef, useState } from "react";

export function useWebcam() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let isMounted = true;

    async function startWebcam() {
      try {
        // Request camera access with optimized settings
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user", // Front-facing camera
            frameRate: { ideal: 30, max: 30 }, // Limit to 30fps for smoother playback
          },
        });

        if (!isMounted) {
          // Component unmounted, stop the stream
          for (const track of stream.getTracks()) {
            track.stop();
          }
          return;
        }

        streamRef.current = stream;

        // Set the stream as the video source
        const currentVideo = videoRef.current;
        if (!currentVideo) return;

        currentVideo.srcObject = stream;

        // Wait for metadata to load, then play
        const handleCanPlay = async () => {
          const videoElement = videoRef.current;
          if (isMounted && videoElement?.srcObject && videoElement.paused) {
            try {
              await videoElement.play();
              console.log("✅ Video playing:", {
                videoWidth: videoElement.videoWidth,
                videoHeight: videoElement.videoHeight,
                readyState: videoElement.readyState,
              });
            } catch (err: unknown) {
              // Ignore interruption errors - they're usually harmless
              // AbortError happens when a new play() interrupts a previous one
              const error = err as Error;
              if (
                error.name !== "AbortError" &&
                error.name !== "NotAllowedError"
              ) {
                console.error("Error playing video:", err);
                setError(`Error playing video: ${error.message}`);
              }
            }
          }
        };

        currentVideo.addEventListener(
          "loadedmetadata",
          () => {
            console.log("Video metadata loaded:", {
              videoWidth: currentVideo.videoWidth,
              videoHeight: currentVideo.videoHeight,
            });
            handleCanPlay();
          },
          { once: true }
        );

        currentVideo.addEventListener("canplay", handleCanPlay, { once: true });
        currentVideo.addEventListener(
          "playing",
          () => {
            console.log("✅ Video is now playing");
          },
          { once: true }
        );

        // If video is already ready, try playing immediately
        if (currentVideo.readyState >= 2) {
          handleCanPlay();
        }

        console.log("Webcam stream set, waiting for video to be ready...");
      } catch (err) {
        if (!isMounted) return;

        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        console.error("Error accessing webcam:", err);
        setError(`Camera access denied: ${errorMessage}`);
      }
    }

    startWebcam();

    // Cleanup function
    return () => {
      isMounted = false;
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }
      const currentVideo = videoRef.current;
      if (currentVideo?.srcObject) {
        currentVideo.srcObject = null;
      }
    };
  }, []);

  return {
    videoRef,
    error,
  };
}
