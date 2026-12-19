import { StyleSheet, Platform, type ViewStyle } from "react-native";
import { Palette } from "../Palette";

export const addGamesModalColors = {
  label: Palette["grey-500"],
  stepperButton: Palette.teal,
  stepperCount: Palette["grey-500"],
  error: Palette["ruby-red"],
  footerBackground: Palette["white"],
  cardBackground: Palette["grey-50"],
};

export const styles = StyleSheet.create({
  card: { 
    height: "70%",
    backgroundColor: addGamesModalColors.cardBackground,
  },
  scroll: {
    flex: 1,
    ...Platform.select<ViewStyle>({ web: { scrollbarGutter: "stable" } as ViewStyle }),
  },
  content: { gap: 16 },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    zIndex: 1,
    elevation: 8,
    backgroundColor: addGamesModalColors.footerBackground,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: addGamesModalColors.label,
    borderRadius: 16,
  },
  submitButton: { alignSelf: "stretch" },
  fieldsRow: { flexDirection: "row", alignItems: "flex-start", gap: 24 },
  field: { gap: 6 },
  dateField: { flex: 1, maxWidth: 200 },
  label: { fontSize: 13, fontWeight: "600", color: addGamesModalColors.label },
  dateInput: {
    borderWidth: 1,
    borderColor: addGamesModalColors.label,
    borderRadius: 8,
    padding: 10,
  },
  dateInputError: {
    borderColor: addGamesModalColors.error,
  },
  stepper: { flexDirection: "row", alignItems: "center", gap: 16 },
  stepperButton: {
    fontSize: 22,
    fontWeight: "700",
    color: addGamesModalColors.stepperButton,
    paddingHorizontal: 8,
  },
  stepperCount: {
    fontSize: 16,
    fontWeight: "600",
    color: addGamesModalColors.stepperCount,
    minWidth: 24,
    textAlign: "center",
  },
  error: { color: addGamesModalColors.error },
});
