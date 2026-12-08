# Facial Proportion & Face-Shape Geometry Guide

A lightweight, privacy-first reference library and mathematical specification for computing front-facing facial proportions from **468-point MediaPipe Face Landmarker** coordinates directly in the browser—without uploading raw photos to a server.

Built as an open geometric reference companion for [YourFaceRating](https://www.yourfacerating.com/) ([free face shape test](https://www.yourfacerating.com/face-shape-test) & [measurement methodology](https://www.yourfacerating.com/methodology)).

---

## Why Browser-Side Landmark Geometry?

Most consumer face-analysis tools either upload raw portraits to opaque cloud APIs or output arbitrary labels without explaining what was measured. Using normalized 2D/3D landmark coordinates (`x`, `y`, `z`) on-device makes every ratio reproducible, inspectable, and verifiable against visible overlay lines.

### Core Ratios Covered (`src/facial-geometry.ts`)

| Metric | Landmark Pair / Formula | Practical Interpretation |
| --- | --- | --- |
| **Face Length-to-Width Ratio** | `verticalSpan(forehead → chin) / bizygomaticWidth` | Separates compact outlines (Round / Square) from elongated outlines (Oblong / Oval). |
| **Jaw-to-Cheek Width Ratio** | `bigonialWidth / bizygomaticWidth` | Measures lower-face tapering vs. angular jaw fullness. |
| **Forehead-to-Jaw Width Ratio** | `foreheadWidth / bigonialWidth` | Key discriminator between Heart (wider upper face), Square (balanced), and Diamond (cheek-dominant). |
| **Canthal Tilt (Degrees)** | `atan2(innerCanthus.y - outerCanthus.y, |outerCanthus.x - innerCanthus.x|)` | Positive = upward outer eye corner; neutral ≈ 0°; negative = downward slope. Interactive tool: [Canthal Tilt Test](https://www.yourfacerating.com/canthal-tilt-test). |
| **Left–Right Bilateral Asymmetry** | Normalized horizontal/vertical midpoint offset across paired eye, brow, cheek, nose, and jaw landmarks (`% of face width`) | Quantifies subtle asymmetry relative to overall face width rather than arbitrary scores. |

---

## Pose Distortion Guardrails

Single-photo 2D projection ratios drift quickly when the head rotates or tilts relative to the camera. Before computing ratios or classifying face shape, enforce three quality gates:

1. **Yaw (`|yaw| > 10°`)**: Head rotation foreshortens the far cheek and inflates apparent left–right asymmetry.
2. **Pitch (`|pitch| > 10°`)**: Looking up/down changes perceived forehead height vs. chin length and shifts apparent canthal tilt.
3. **Roll (`|roll| > 10°`)**: Tilted cameras skew horizontal reference lines unless landmarks are first de-rotated around the inter-ocular axis.

---

## Visual Face-Shape Calibration Guides

Reference posters summarizing the 6 primary face-shape silhouettes (Oval, Round, Square, Heart, Diamond, Oblong) and proportion cues:

### Women's Face Shapes Guide
![Women's 6 Face Shapes Geometry & Hairstyle Guide](assets/women-face-shapes-guide.png)

### Men's Face Shapes Guide
![Men's 6 Face Shapes Geometry & Hairstyle Guide](assets/men-face-shapes-guide.png)

---

## Quick Usage (TypeScript / Zero Dependencies)

```ts
import {
  computeCanthalTiltDeg,
  computeFaceProportions,
  classifyFaceShape,
} from "./src/facial-geometry";

// Pass 468 normalized MediaPipe landmarks + image pixel dimensions
const proportions = computeFaceProportions(landmarks, imageWidth, imageHeight);
const shape = classifyFaceShape(proportions);
const tiltDeg = computeCanthalTiltDeg(landmarks, imageWidth, imageHeight);

console.log({ proportions, shape, tiltDeg });
```

## Live Interactive Demo

Try these geometric measurements interactively in your browser (local MediaPipe landmarking with inspectable green measurement lines and blue reference lines):

- **AI Face Rating & Facial Harmony**: https://www.yourfacerating.com/
- **Face Shape Test (6-Shape Calibration)**: https://www.yourfacerating.com/face-shape-test
- **Jawline Rating & Lower-Face Proportions**: https://www.yourfacerating.com/jawline-rating
- **PSL Scale & Objective Breakdown**: https://www.yourfacerating.com/psl-scale
- **Full Methodology Notes**: https://www.yourfacerating.com/methodology

---

## License

MIT License — see [LICENSE](LICENSE).
