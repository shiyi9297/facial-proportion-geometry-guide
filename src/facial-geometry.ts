/**
 * Zero-dependency facial proportion & face-shape geometry helpers
 * for 468-point MediaPipe Face Landmarker coordinates.
 *
 * Reference documentation: https://www.yourfacerating.com/methodology
 */

export interface Landmark {
  x: number;
  y: number;
  z?: number;
}

export interface FaceProportions {
  lengthToWidth: number;
  jawToCheek: number;
  foreheadToCheek: number;
  foreheadToJaw: number;
  rollDeg: number;
  poseCaution: boolean;
}

export type FaceShapeLabel =
  | "oval"
  | "round"
  | "square"
  | "heart"
  | "diamond"
  | "oblong";

// Standard MediaPipe FaceMesh 468-point indices
export const LANDMARKS = {
  foreheadTop: 10,
  chinBottom: 152,
  leftCheek: 234,
  rightCheek: 454,
  leftForehead: 54,
  rightForehead: 284,
  leftJaw: 172,
  rightJaw: 397,
  leftEyeOuter: 33,
  leftEyeInner: 133,
  rightEyeInner: 362,
  rightEyeOuter: 263,
} as const;

function toPixel(pt: Landmark, width: number, height: number) {
  return { x: pt.x * width, y: pt.y * height };
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Computes head roll angle (degrees) from the inter-ocular axis.
 */
export function computeEyeAxisRollDeg(
  landmarks: readonly Landmark[],
  width: number,
  height: number,
): number {
  const left = toPixel(landmarks[LANDMARKS.leftEyeOuter], width, height);
  const right = toPixel(landmarks[LANDMARKS.rightEyeOuter], width, height);
  return (Math.atan2(right.y - left.y, right.x - left.x) * 180) / Math.PI;
}

/**
 * Computes average signed canthal tilt (degrees) relative to the inter-ocular horizon.
 * Positive values indicate an upward outer eye corner.
 */
export function computeCanthalTiltDeg(
  landmarks: readonly Landmark[],
  width: number,
  height: number,
): number | null {
  if (landmarks.length < 468 || width <= 0 || height <= 0) return null;
  const rollRad = (computeEyeAxisRollDeg(landmarks, width, height) * Math.PI) / 180;
  const rotate = (p: { x: number; y: number }) => ({
    x: p.x * Math.cos(-rollRad) - p.y * Math.sin(-rollRad),
    y: p.x * Math.sin(-rollRad) + p.y * Math.cos(-rollRad),
  });

  const lOut = rotate(toPixel(landmarks[LANDMARKS.leftEyeOuter], width, height));
  const lIn = rotate(toPixel(landmarks[LANDMARKS.leftEyeInner], width, height));
  const rIn = rotate(toPixel(landmarks[LANDMARKS.rightEyeInner], width, height));
  const rOut = rotate(toPixel(landmarks[LANDMARKS.rightEyeOuter], width, height));

  // Image y increases downward, so higher outer corner => smaller y => positive tilt
  const leftTilt = (Math.atan2(lIn.y - lOut.y, Math.abs(lIn.x - lOut.x)) * 180) / Math.PI;
  const rightTilt = (Math.atan2(rIn.y - rOut.y, Math.abs(rOut.x - rIn.x)) * 180) / Math.PI;

  return Number(((leftTilt + rightTilt) / 2).toFixed(2));
}

/**
 * Computes primary width/length proportions for front-facing portraits.
 */
export function computeFaceProportions(
  landmarks: readonly Landmark[],
  width: number,
  height: number,
): FaceProportions | null {
  if (landmarks.length < 468 || width <= 0 || height <= 0) return null;

  const faceLength = distance(
    toPixel(landmarks[LANDMARKS.foreheadTop], width, height),
    toPixel(landmarks[LANDMARKS.chinBottom], width, height),
  );
  const cheekWidth = distance(
    toPixel(landmarks[LANDMARKS.leftCheek], width, height),
    toPixel(landmarks[LANDMARKS.rightCheek], width, height),
  );
  const foreheadWidth = distance(
    toPixel(landmarks[LANDMARKS.leftForehead], width, height),
    toPixel(landmarks[LANDMARKS.rightForehead], width, height),
  );
  const jawWidth = distance(
    toPixel(landmarks[LANDMARKS.leftJaw], width, height),
    toPixel(landmarks[LANDMARKS.rightJaw], width, height),
  );

  if (cheekWidth <= 0 || jawWidth <= 0) return null;

  const rollDeg = computeEyeAxisRollDeg(landmarks, width, height);
  return {
    lengthToWidth: Number((faceLength / cheekWidth).toFixed(3)),
    jawToCheek: Number((jawWidth / cheekWidth).toFixed(3)),
    foreheadToCheek: Number((foreheadWidth / cheekWidth).toFixed(3)),
    foreheadToJaw: Number((foreheadWidth / jawWidth).toFixed(3)),
    rollDeg: Number(rollDeg.toFixed(2)),
    poseCaution: Math.abs(rollDeg) > 10,
  };
}

/**
 * Simple transparent rule-based baseline classifier for the 6 common face shapes.
 */
export function classifyFaceShape(p: FaceProportions): FaceShapeLabel {
  if (p.lengthToWidth >= 1.48) return "oblong";
  if (p.foreheadToJaw >= 1.18 && p.jawToCheek < 0.78) return "heart";
  if (p.foreheadToCheek < 0.84 && p.jawToCheek < 0.78) return "diamond";
  if (p.lengthToWidth <= 1.24) {
    return p.jawToCheek >= 0.84 ? "square" : "round";
  }
  return p.jawToCheek >= 0.86 ? "square" : "oval";
}
