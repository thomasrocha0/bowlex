import { useRef, type ComponentRef } from "react";
import { PanResponder, Pressable, View, type GestureResponderEvent } from "react-native";
import { PIN_ROWS, hasPin, pinAtPoint, setPin, togglePin } from "../../lib/pinLeaves";
import { pinLeaveSizes, styles } from "./PinLeaveInputStylings";

interface PinLeaveInputProps {
  scale: number;
  /** Bitmask of pins left standing after the frame's first roll (see lib/pinLeaves). */
  leave: number;
  onChangeLeave: (leave: number) => void;
  disabled?: boolean;
}

// Movement (px) before a press becomes a drag; anything less stays a tap on the pin.
const DRAG_THRESHOLD = 4;

/**
 * Tap a pin to toggle it. Press and drag across the rack to paint: the first
 * pin flips, and every other pin dragged over takes that same state. The
 * gesture lives on this rack, so it never reaches another frame's pins.
 */
export function PinLeaveInput({ scale, leave, onChangeLeave, disabled }: PinLeaveInputProps) {
  const { pinSize, gap } = pinLeaveSizes(scale);
  const rackRef = useRef<ComponentRef<typeof View>>(null);

  // The responder is created once, so it reads current props through this ref.
  const latest = useRef({ leave, onChangeLeave, disabled, pinSize, gap });
  latest.current = { leave, onChangeLeave, disabled, pinSize, gap };

  const pressStart = useRef<{ pageX: number; pageY: number } | null>(null);
  // On web a pin's onPress comes from the browser click, which can still fire after a drag that ends on it.
  const suppressNextPress = useRef(false);
  const drag = useRef<{
    origin: { x: number; y: number } | null;
    working: number;
    paintSelected: boolean | null;
    visited: Set<number>;
    pending: { pageX: number; pageY: number }[];
  } | null>(null);

  const paintAt = (pageX: number, pageY: number) => {
    const state = drag.current;
    if (!state?.origin) return;
    const { pinSize, gap, onChangeLeave } = latest.current;
    const pin = pinAtPoint(pageX - state.origin.x, pageY - state.origin.y, pinSize, gap);
    if (pin === null || state.visited.has(pin)) return;

    state.visited.add(pin);
    state.paintSelected ??= !hasPin(state.working, pin);
    state.working = setPin(state.working, pin, state.paintSelected);
    onChangeLeave(state.working);
  };

  const pagePoint = (e: GestureResponderEvent) => ({ pageX: e.nativeEvent.pageX, pageY: e.nativeEvent.pageY });

  const endDrag = () => {
    if (drag.current?.visited.size) {
      suppressNextPress.current = true;
      setTimeout(() => (suppressNextPress.current = false), 0);
    }
    drag.current = null;
  };

  const responder = useRef(
    PanResponder.create({
      // Never claim the press itself, so a plain tap still reaches the pin's onPress.
      onStartShouldSetPanResponderCapture: (e) => {
        pressStart.current = pagePoint(e);
        return false;
      },
      onMoveShouldSetPanResponderCapture: (_e, g) =>
        !latest.current.disabled && Math.abs(g.dx) + Math.abs(g.dy) > DRAG_THRESHOLD,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        drag.current = {
          origin: null,
          working: latest.current.leave,
          paintSelected: null,
          visited: new Set(),
          pending: [...(pressStart.current ? [pressStart.current] : []), pagePoint(e)],
        };
        // Measured per gesture since the frames row and the modal both scroll.
        rackRef.current?.measure((_x, _y, _w, _h, pageX, pageY) => {
          const state = drag.current;
          if (!state) return;
          state.origin = { x: pageX, y: pageY };
          state.pending.forEach((point) => paintAt(point.pageX, point.pageY));
          state.pending = [];
        });
      },
      onPanResponderMove: (e) => {
        const state = drag.current;
        if (!state) return;
        if (state.origin) paintAt(e.nativeEvent.pageX, e.nativeEvent.pageY);
        else state.pending.push(pagePoint(e));
      },
      onPanResponderRelease: endDrag,
      onPanResponderTerminate: endDrag,
    })
  ).current;

  const handlePress = (pin: number) => {
    if (suppressNextPress.current) {
      suppressNextPress.current = false;
      return;
    }
    onChangeLeave(togglePin(leave, pin));
  };

  return (
    <View ref={rackRef} style={[styles.rack, { gap }]} {...responder.panHandlers}>
      {PIN_ROWS.map((row) => (
        <View key={row[0]} style={[styles.row, { gap }]}>
          {row.map((pin) => {
            const selected = hasPin(leave, pin);
            return (
              <Pressable
                key={pin}
                role="button"
                aria-label={`${pin} pin`}
                aria-selected={selected}
                aria-disabled={disabled}
                disabled={disabled}
                onPress={() => handlePress(pin)}
                style={[
                  styles.pin,
                  { width: pinSize, height: pinSize, borderRadius: pinSize / 2 },
                  disabled && styles.pinDisabled,
                  selected && styles.pinSelected,
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
