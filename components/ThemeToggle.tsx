import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/constants/theme';

export function ThemeToggle() {
  const { themeMode, toggleTheme, colorScheme } = useTheme();
  const colors = Colors[colorScheme];

  const getThemeIcon = () => {
    switch (themeMode) {
      case 'light':
        return '☀️';
      case 'dark':
        return '🌙';
      case 'auto':
        return '🔄';
      default:
        return '🔄';
    }
  };

  const getThemeLabel = () => {
    switch (themeMode) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'auto':
        return 'Auto';
      default:
        return 'Auto';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.toggle, { backgroundColor: colors.inputBackground || colors.background, borderColor: colors.border || colors.icon }]}
      onPress={toggleTheme}
    >
      <Text style={styles.icon}>{getThemeIcon()}</Text>
      <Text style={[styles.label, { color: colors.text }]}>{getThemeLabel()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
  },
  icon: {
    fontSize: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});


