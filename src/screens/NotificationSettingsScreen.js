import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const NotificationSettingsScreen = ({ navigation }) => {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [announcementAlerts, setAnnouncementAlerts] = useState(true);
  const [messageAlerts, setMessageAlerts] = useState(true);
  const [systemUpdates, setSystemUpdates] = useState(false);
  const [marketingEmails, setMarketingEmails] = useState(false);

  const NotificationOption = ({ 
    icon, 
    title, 
    description, 
    value, 
    onToggle,
    color = '#007AFF'
  }) => (
    <View style={styles.notificationOption}>
      <View style={styles.notificationLeft}>
        <View style={[styles.notificationIcon, { backgroundColor: `${color}20` }]}>
          <Icon name={icon} size={20} color={color} />
        </View>
        <View style={styles.notificationTextContainer}>
          <Text style={styles.notificationTitle}>{title}</Text>
          <Text style={styles.notificationDescription}>{description}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.toggle, value && styles.toggleActive]}
        onPress={onToggle}
      >
        <View style={[styles.toggleCircle, value && styles.toggleCircleActive]} />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#1D1D1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification Settings</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        {/* Notification Channels */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Channels</Text>
          <View style={styles.settingsCard}>
            <NotificationOption
              icon="notifications"
              title="Push Notifications"
              description="Receive alerts on your device"
              value={pushNotifications}
              onToggle={() => setPushNotifications(!pushNotifications)}
              color="#007AFF"
            />
            
            <NotificationOption
              icon="email"
              title="Email Notifications"
              description="Get updates via email"
              value={emailNotifications}
              onToggle={() => setEmailNotifications(!emailNotifications)}
              color="#34C759"
            />
            
            <NotificationOption
              icon="sms"
              title="SMS Notifications"
              description="Receive text message alerts"
              value={smsNotifications}
              onToggle={() => setSmsNotifications(!smsNotifications)}
              color="#FF9500"
            />
          </View>
        </View>

        {/* Alert Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alert Types</Text>
          <View style={styles.settingsCard}>
            <NotificationOption
              icon="campaign"
              title="Announcement Alerts"
              description="New posts and important updates"
              value={announcementAlerts}
              onToggle={() => setAnnouncementAlerts(!announcementAlerts)}
              color="#5856D6"
            />
            
            <NotificationOption
              icon="chat"
              title="Message Alerts"
              description="Direct messages and replies"
              value={messageAlerts}
              onToggle={() => setMessageAlerts(!messageAlerts)}
              color="#FF2D55"
            />
            
            <NotificationOption
              icon="system-update"
              title="System Updates"
              description="App maintenance and feature updates"
              value={systemUpdates}
              onToggle={() => setSystemUpdates(!systemUpdates)}
              color="#8E8E93"
            />
          </View>
        </View>

        {/* Marketing Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Marketing Preferences</Text>
          <View style={styles.settingsCard}>
            <NotificationOption
              icon="local-offer"
              title="Marketing Emails"
              description="Promotional content and offers"
              value={marketingEmails}
              onToggle={() => setMarketingEmails(!marketingEmails)}
              color="#AF52DE"
            />
          </View>
        </View>

        {/* Notification Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quiet Hours</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity style={styles.scheduleOption}>
              <View style={styles.scheduleLeft}>
                <View style={[styles.scheduleIcon, { backgroundColor: 'rgba(255, 149, 0, 0.1)' }]}>
                  <Icon name="access-time" size={20} color="#FF9500" />
                </View>
                <View>
                  <Text style={styles.scheduleTitle}>Do Not Disturb</Text>
                  <Text style={styles.scheduleDescription}>Set quiet hours for notifications</Text>
                </View>
              </View>
              <Icon name="chevron-right" size={20} color="#BDC3C7" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Emergency Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Settings</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity style={styles.emergencyOption}>
              <View style={styles.emergencyLeft}>
                <View style={[styles.emergencyIcon, { backgroundColor: 'rgba(255, 59, 48, 0.1)' }]}>
                  <Icon name="warning" size={20} color="#FF3B30" />
                </View>
                <View>
                  <Text style={styles.emergencyTitle}>Emergency Alerts</Text>
                  <Text style={styles.emergencyDescription}>Critical and time-sensitive alerts</Text>
                </View>
              </View>
              <Text style={styles.emergencyStatus}>Always On</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton}>
          <Icon name="check" size={20} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>Save Preferences</Text>
        </TouchableOpacity>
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
  notificationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  notificationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D1D1F',
    marginBottom: 2,
  },
  notificationDescription: {
    fontSize: 12,
    color: '#6C757D',
  },
  toggle: {
    width: 51,
    height: 31,
    borderRadius: 15.5,
    backgroundColor: '#E5E5EA',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#007AFF',
  },
  toggleCircle: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    backgroundColor: '#FFFFFF',
    transform: [{ translateX: 0 }],
  },
  toggleCircleActive: {
    transform: [{ translateX: 20 }],
  },
  scheduleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  scheduleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scheduleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  scheduleTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D1D1F',
    marginBottom: 2,
  },
  scheduleDescription: {
    fontSize: 12,
    color: '#6C757D',
  },
  emergencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  emergencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emergencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D1D1F',
    marginBottom: 2,
  },
  emergencyDescription: {
    fontSize: 12,
    color: '#6C757D',
  },
  emergencyStatus: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '500',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default NotificationSettingsScreen;