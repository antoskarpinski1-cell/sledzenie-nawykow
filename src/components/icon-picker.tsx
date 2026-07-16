import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { hexToRgba } from '@/utils/color';

type IconPickerProps = {
  icons: (keyof typeof Ionicons.glyphMap)[];
  selected: keyof typeof Ionicons.glyphMap | null;
  accent: string;
  onSelect: (icon: keyof typeof Ionicons.glyphMap) => void;
};

export function IconPicker({ icons, selected, accent, onSelect }: IconPickerProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {icons.map((icon) => {
        const isSelected = icon === selected;
        return (
          <Pressable
            key={icon}
            onPress={() => onSelect(icon)}
            accessibilityLabel={icon}
            style={[
              styles.cell,
              {
                backgroundColor: isSelected ? hexToRgba(accent, 0.16) : theme.backgroundElement,
                borderColor: isSelected ? accent : 'transparent',
              },
            ]}>
            <Ionicons name={icon} size={20} color={isSelected ? accent : theme.textSecondary} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
