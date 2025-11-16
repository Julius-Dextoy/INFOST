import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const AppSettingsScreen = ({ navigation }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);
  const [locationServices, setLocationServices] = useState(true);
  const [analytics, setAnalytics] = useState(true);

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will remove temporary files and free up storage space. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear Cache', 
          style: 'destructive',
          onPress: () => Alert.alert('Success', 'Cache cleared successfully!')
        }
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'This will reset all app settings to their default values. Your data will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => Alert.alert('Success', 'Settings reset successfully!')
        }
      ]
    );
  };

  const SettingOption = ({ 
    icon, 
    title, 
    description, 
    type = 'navigation',
    value,
    onToggle,
    onPress,
    color = '#007AFF'
  }) => (
    <TouchableOpacity 
      style={styles.settingOption} 
      onPress={type === 'toggle' ? null : onPress}
      disabled={type === 'toggle'}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.settingIcon, { backgroundColor: `${color}20` }]}>
          <Icon name={icon} size={20} color={color} />
        </View>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingDescription}>{description}</Text>
        </View>
      </View>
      
      {type === 'toggle' ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: '#E5E5EA', true: color }}
          thumbColor="#FFFFFF"
        />
      ) : (
        <Icon name="chevron-right" size={20} color="#BDC3C7" />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#1D1D1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>App Settings</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        {/* Appearance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="dark-mode"
              title="Dark Mode"
              description="Switch between light and dark themes"
              type="toggle"
              value={darkMode}
              onToggle={setDarkMode}
              color="#8E8E93"
            />
            
            <SettingOption
              icon="text-fields"
              title="Text Size"
              description="Adjust the text size throughout the app"
              onPress={() => Alert.alert('Text Size', 'Adjust text size settings.')}
              color="#5856D6"
            />
            
            <SettingOption
              icon="language"
              title="Language"
              description="Change app language"
              onPress={() => Alert.alert('Language', 'Select your preferred language.')}
              color="#34C759"
            />
          </View>
        </View>

        {/* Privacy & Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="fingerprint"
              title="Biometric Authentication"
              description="Use fingerprint or face ID to secure the app"
              type="toggle"
              value={biometricAuth}
              onToggle={setBiometricAuth}
              color="#FF9500"
            />
            
            <SettingOption
              icon="location-on"
              title="Location Services"
              description="Allow app to access your location"
              type="toggle"
              value={locationServices}
              onToggle={setLocationServices}
              color="#FF2D55"
            />
            
            <SettingOption
              icon="analytics"
              title="Usage Analytics"
              description="Help improve the app by sharing usage data"
              type="toggle"
              value={analytics}
              onToggle={setAnalytics}
              color="#AF52DE"
            />
          </View>
        </View>

        {/* Data & Storage */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Storage</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="save"
              title="Auto Backup"
              description="Automatically backup your data to the cloud"
              type="toggle"
              value={autoBackup}
              onToggle={setAutoBackup}
              color="#007AFF"
            />
            
            <SettingOption
              icon="data-saver"
              title="Data Saver Mode"
              description="Reduce data usage when on mobile networks"
              type="toggle"
              value={dataSaver}
              onToggle={setDataSaver}
              color="#34C759"
            />
            
            <SettingOption
              icon="storage"
              title="Storage Usage"
              description="View and manage app storage"
              onPress={() => Alert.alert('Storage', 'View detailed storage usage.')}
              color="#FF9500"
            />
            
            <SettingOption
              icon="delete"
              title="Clear Cache"
              description="Free up storage space"
              onPress={handleClearCache}
              color="#FF3B30"
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="notifications"
              title="Notification Settings"
              description="Manage how you receive notifications"
              onPress={() => navigation.navigate('NotificationSettings')}
              color="#5856D6"
            />
            
            <SettingOption
              icon="volume-up"
              title="Sounds & Vibration"
              description="Customize notification sounds"
              onPress={() => Alert.alert('Sounds', 'Customize notification sounds and vibration.')}
              color="#AF52DE"
            />
          </View>
        </View>

        {/* Advanced */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Advanced</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="developer-mode"
              title="Developer Options"
              description="Advanced settings for developers"
              onPress={() => Alert.alert('Developer Options', 'Access developer settings.')}
              color="#8E8E93"
            />
            
            <SettingOption
              icon="bug-report"
              title="Debug Mode"
              description="Enable detailed logging for troubleshooting"
              type="toggle"
              value={false}
              onToggle={() => {}}
              color="#FF3B30"
            />
            
            <SettingOption
              icon="refresh"
              title="Reset Settings"
              description="Restore all settings to default"
              onPress={handleResetSettings}
              color="#FF9500"
            />
          </View>
        </View>

        {/* App Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Build Number</Text>
              <Text style={styles.infoValue}>2024.01.001</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>January 15, 2024</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Storage Used</Text>
              <Text style={styles.infoValue}>45.2 MB</Text>
            </View>
          </View>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          <View style={styles.settingsCard}>
            <SettingOption
              icon="policy"
              title="Privacy Policy"
              description="Read our privacy policy"
              onPress={() => Alert.alert('Privacy Policy', 'View our privacy policy.')}
              color="#6C757D"
            />
            
            <SettingOption
              icon="description"
              title="Terms of Service"
              description="Read our terms and conditions"
              onPress={() => Alert.alert('Terms of Service', 'View our terms of service.')}
              color="#6C757D"
            />
            
            <SettingOption
              icon="copyright"
              title="Open Source Licenses"
              description="View third-party licenses"
              onPress={() => Alert.alert('Licenses', 'View open source licenses.')}
              color="#6C757D"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1D1D1F',
  },
  headerPlaceholder: {
    width: 32,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1D1D1F',
    marginBottom: 16,
  },
  settingsCard: {
    backgroundColor: '#FBFBFD',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    overflow: 'hidden',
  },
  settingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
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
    color: '#1D1D1F',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#6C757D',
  },
  infoCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6C757D',
  },
  infoValue: {
    fontSize: 14,
    color: '#1D1D1F',
    fontWeight: '500',
  },
});

export default AppSettingsScreen;