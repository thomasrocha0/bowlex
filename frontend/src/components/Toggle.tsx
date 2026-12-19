import { Switch, type SwitchProps } from "react-native";
import { Palette } from "./Palette";

type ToggleProps = Pick<SwitchProps, "value" | "onValueChange" | "disabled" | "accessibilityLabel">;

export function Toggle(props: ToggleProps) {
  return (
    <Switch
      {...props}
      trackColor={{ false: Palette["grey-300"], true: Palette.teal }}
      thumbColor={Palette.white}
      // react-native-web only: the "on" thumb color, which defaults to green. Not in RN's Switch types.
      {...({ activeThumbColor: Palette.white } as object)}
    />
  );
}
