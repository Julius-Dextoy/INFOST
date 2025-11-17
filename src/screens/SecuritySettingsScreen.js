import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Switch,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialIcons';

const SecuritySettingsScreen = ({ navigation }) => {
  const { colors, isDarkMode, toggleDarkMode } = useTheme();

  const handleDarkModeToggle = (value) => {
    toggleDarkMode(value);
  };

  const SettingOption = ({ 
    icon, 
    title, 
    description, 
    type = 'navigation',
    value,
    onToggle,
    onPress,
    color
  }) => (
    <TouchableOpacity 
      style={[styles.settingOption, { borderBottomColor: colors.border }]} 
      onPress={type === 'toggle' ? null : onPress}
      disabled={type === 'toggle'}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.settingIcon, { backgroundColor: `${color}20` }]}>
          <Icon name={icon} size={20} color={color} />
        </View>
        <View style={styles.settingTextContainer}>
          <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>{description}</Text>
        </View>
      </View>
      
      {type === 'toggle' ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: colors.border, true: color }}
          thumbColor={colors.background}
        />
      ) : (
        <Icon name="chevron-right" size={20} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.surface,
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    headerPlaceholder: {
      width: 32,
    },
    content: {
      padding: 20,
      backgroundColor: colors.background,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 16,
    },
    settingsCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    settingOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    settingIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    settingTextContainer: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '500',
      marginBottom: 2,
    },
    settingDescription: {
      fontSize: 12,
    },
    themePreview: {
      borderRadius: 12,
      padding: 16,
      borderWidth: 2,
      borderColor: colors.border,
    },
    themePreviewHeader: {
      marginBottom: 16,
    },
    themePreviewTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    themePreviewSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    themePreviewContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    themeItem: {
      alignItems: 'center',
    },
    themeColor: {
      width: 40,
      height: 40,
      borderRadius: 8,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },
    themeText: {
      fontSize: 10,
      color: colors.text,
      fontWeight: '500',
    },
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="vpn-key"
              title="Change Password"
              description="Update your account password"
              onPress={() => navigation.navigate('ChangePassword')}
              color={colors.success}
            />
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="dark-mode"
              title="Dark Mode"
              description="Switch between light and dark themes"
              type="toggle"
              value={isDarkMode}
              onToggle={handleDarkModeToggle}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Current Theme Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Theme</Text>
          <View style={styles.themePreview}>
            <View style={styles.themePreviewHeader}>
              <Text style={styles.themePreviewTitle}>
                {isDarkMode ? 'Dark Mode' : 'Light Mode'}
              </Text>
              <Text style={styles.themePreviewSubtitle}>
                This is how the app currently looks
              </Text>
            </View>
            <View style={styles.themePreviewContent}>
              <View style={styles.themeItem}>
                <View style={[styles.themeColor, { backgroundColor: colors.background }]} />
                <Text style={styles.themeText}>Background</Text>
              </View>
              <View style={styles.themeItem}>
                <View style={[styles.themeColor, { backgroundColor: colors.card }]} />
                <Text style={styles.themeText}>Cards</Text>
              </View>
              <View style={styles.themeItem}>
                <View style={[styles.themeColor, { backgroundColor: colors.primary }]} />
                <Text style={styles.themeText}>Primary</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default SecuritySettingsScreen;