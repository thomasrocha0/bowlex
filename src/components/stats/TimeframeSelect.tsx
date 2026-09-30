import { useState } from "react";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import { styles } from "./TimeframeSelectStylings";

interface TimeframeOption<T extends string> {
  value: T;
  label: string;
}

interface TimeframeSelectProps<T extends string> {
  value: T;
  options: TimeframeOption<T>[];
  onChange: (value: T) => void;
}

export function TimeframeSelect<T extends string>({ value, options, onChange }: TimeframeSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === value);

  const handleSelect = (next: T) => {
    onChange(next);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.trigger} onPress={() => setIsOpen((open) => !open)}>
        <Text style={styles.triggerLabel}>{selectedOption?.label}</Text>
        <Text style={styles.triggerChevron}>{isOpen ? "▲" : "▼"}</Text>
      </TouchableOpacity>

      {isOpen && (
        <>
          <Pressable style={styles.backdrop} onPress={() => setIsOpen(false)} />
          <View style={styles.menu}>
            {options.map((option) => (
              <TouchableOpacity key={option.value} style={styles.menuItem} onPress={() => handleSelect(option.value)}>
                <Text style={[styles.menuItemLabel, value === option.value && styles.menuItemLabelActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
}
