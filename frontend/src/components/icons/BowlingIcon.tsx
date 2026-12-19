import { useId } from "react";
import Svg, { Circle, G, Mask, Path, Rect } from "react-native-svg";

interface BowlingIconProps {
  color: string;
  size: number;
}

// Hand-drawn for this app (no third-party artwork) on a 24x24 grid.

/** Pin outline, without the band (the band is cut out by a mask). */
export const PIN_PATH =
  "M7 2C8.7 2 9.6 3.4 9.3 5.2C9.1 6.4 8.4 7.3 8.4 8.3C8.4 9.6 11 11.6 11 15.5" +
  "C11 18.4 10.2 20.6 9.6 22H4.4C3.8 20.6 3 18.4 3 15.5C3 11.6 5.6 9.6 5.6 8.3" +
  "C5.6 7.3 4.9 6.4 4.7 5.2C4.4 3.4 5.3 2 7 2Z";

/** The band across the pin's neck. Spans the whole icon so it cuts through both edges. */
export const BAND = { y: 6.2, height: 0.9 };

/** The ball sits behind the pin's right side. */
export const BALL = { cx: 15.5, cy: 16, r: 6 };

/** Finger holes, placed on the part of the ball the pin doesn't cover. */
export const FINGER_HOLES = [
  { cx: 16.6, cy: 13.6, r: 0.75 },
  { cx: 18.6, cy: 13.8, r: 0.75 },
  { cx: 17.8, cy: 15.9, r: 0.85 },
];

/** Clear space kept between the pin's edge and the ball. */
export const PIN_BALL_GAP = 1.2;

/** A bowling pin with a ball behind it, used as the Games tab icon. */
export function BowlingIcon({ color, size }: BowlingIconProps) {
  // Mask ids must be unique per rendered icon; useId's ":" characters aren't
  // safe inside url(#...), so strip them.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const pinMaskId = `pin-${id}`;
  const ballMaskId = `ball-${id}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Pin: everything visible except the band. */}
      <Mask id={pinMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <Rect x="0" y="0" width="24" height="24" fill="white" />
        <Rect x="0" y={BAND.y} width="24" height={BAND.height} fill="black" />
      </Mask>

      {/* Ball: hidden under the pin plus a PIN_BALL_GAP margin around it, and at the finger holes. */}
      <Mask id={ballMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <Rect x="0" y="0" width="24" height="24" fill="white" />
        <Path d={PIN_PATH} fill="black" stroke="black" strokeWidth={PIN_BALL_GAP * 2} strokeLinejoin="round" />
        {FINGER_HOLES.map((hole, index) => (
          <Circle key={index} cx={hole.cx} cy={hole.cy} r={hole.r} fill="black" />
        ))}
      </Mask>

      <G mask={`url(#${ballMaskId})`}>
        <Circle cx={BALL.cx} cy={BALL.cy} r={BALL.r} fill={color} />
      </G>
      <G mask={`url(#${pinMaskId})`}>
        <Path d={PIN_PATH} fill={color} />
      </G>
    </Svg>
  );
}
