import { useRef, useState, type ComponentRef } from "react";
import { Modal, Pressable, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles, infoPopoverColors, ICON_SIZE, POPOVER_WIDTH, POPOVER_GAP, SCREEN_MARGIN } from "./InfoPopoverStylings";

interface InfoPopoverProps {
  /** One line each, shown in the popover. The caller decides when to render this at all. */
  messages: string[];
  /** Screen-reader label for the icon button. */
  label: string;
}

interface Anchor {
  top: number;
  left: number;
}

/**
 * A red info icon that opens a small panel anchored just below it.
 * Built from RN primitives (rather than an HTML <dialog>) so it works on
 * iOS/Android too -- on web these render as a plain <button> and <div>s.
 *
 * The panel renders in a transparent full-screen Modal so a tap anywhere
 * outside it -- including on the icon again -- lands on the backdrop and
 * closes it; the panel itself is a Pressable with no onPress, so taps on it
 * are swallowed instead of reaching the backdrop (same pattern as Modal.tsx).
 * Its open state lives here, so unmounting it (e.g. once there's nothing
 * left to explain) also closes it.
 */
export function InfoPopover({ messages, label }: InfoPopoverProps) {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const iconRef = useRef<ComponentRef<typeof View>>(null);
  const { width: windowWidth } = useWindowDimensions();

  const open = () => {
    iconRef.current?.measureInWindow((x, y, _width, height) => {
      const maxLeft = windowWidth - POPOVER_WIDTH - SCREEN_MARGIN;
      setAnchor({ top: y + height + POPOVER_GAP, left: Math.max(SCREEN_MARGIN, Math.min(x, maxLeft)) });
    });
  };
  const close = () => setAnchor(null);

  return (
    <>
      <Pressable
        ref={iconRef}
        onPress={open}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: anchor !== null }}
      >
        <Ionicons name="information-circle" size={ICON_SIZE} color={infoPopoverColors.icon} />
      </Pressable>

      <Modal visible={anchor !== null} transparent animationType="none" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close">
          {anchor && (
            <Pressable style={[styles.popover, anchor]} accessibilityLiveRegion="polite">
              {messages.map((message) => (
                <Text key={message} style={styles.message}>
                  {message}
                </Text>
              ))}
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </>
  );
}
