export type {
  Keypoint,
  Face,
} from "@tensorflow-models/face-landmarks-detection";

export interface FaceMetrics {
  headTiltX: number;
  headTiltY: number;
  mouthOpenRatio: number;
  smileIntensity: number;
}

export interface HandMetrics {
  leftHandVisible: boolean;
  rightHandVisible: boolean;
  leftHandLandmarks: number;
  rightHandLandmarks: number;
  gesture: string;
}
