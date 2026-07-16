import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type ColorSwatchPickerProps = {
  colors: readonly string[];
  selected: string;
  onSelect: (color: string) => void;
};

export function ColorSwatchPicker({ colors, selected, onSelect }: ColorSwatchPickerProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {colors.map((color) => {
        const isSelected = color === selected;
        return (
          <Pressable
            key={color}
            onPress={() => onSelect(color)}
            accessibilityLabel={`Kolor ${color}`}
            style={[
              styles.swatch,
              {
                backgroundColor: color,
                borderColor: isSelected ? theme.text : 'transparent',
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
  },
});
