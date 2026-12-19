import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal as RNModal, Platform, Pressable, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from "react-native";
import { styles } from "./ModalStylings";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  cardStyle?: StyleProp<ViewStyle>;
  floating?: boolean;
  /** Shown centered in the header row, between the title and Close. */
  headerCenter?: ReactNode;
  children: ReactNode;
}

/**
 * Thin wrapper over RN's built-in Modal: backdrop (tap to close), a card,
 * and a header with an optional title + close button. Deliberately has no
 * built-in scrolling -- callers wrap their own content in a ScrollView when
 * needed, since not every use of Modal will.
 */
export function Modal({ visible, onClose, title, cardStyle, floating, headerCenter, children }: ModalProps) {
  return (
    <RNModal visible={visible} animationType={floating ? "fade" : "slide"} transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.keyboardAvoiding} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={[styles.backdrop, floating && styles.backdropFloating]} onPress={onClose}>
          <Pressable style={[styles.card, floating && styles.cardFloating, cardStyle]}>
            <View style={styles.header}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              <TouchableOpacity onPress={onClose} hitSlop={8}>
                <Text style={styles.close}>Close</Text>
              </TouchableOpacity>
              {headerCenter && <View style={styles.headerCenter}>{headerCenter}</View>}
            </View>
            {children}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </RNModal>
  );
}
