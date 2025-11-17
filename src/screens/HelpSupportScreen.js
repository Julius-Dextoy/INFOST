import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Linking,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../context/ThemeContext';

const HelpSupportScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'Choose how you would like to contact our support team:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Email Support', 
          onPress: () => Linking.openURL('mailto:support@infost.com?subject=InFost Support Request')
        },
        { 
          text: 'Call Support', 
          onPress: () => Linking.openURL('tel:+15551234567')
        }
      ]
    );
  };

  const handleOpenFAQ = () => {
    Alert.alert('FAQs', 'Frequently Asked Questions will be available in the next update.');
  };

  const handleReportIssue = () => {
    Alert.alert(
      'Report an Issue',
      'Describe the issue you\'re experiencing:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Continue', 
          onPress: () => navigation.navigate('ReportIssue')
        }
      ]
    );
  };

  const SupportOption = ({ icon, title, description, onPress, color = colors.primary }) => (
    <TouchableOpacity style={[styles.supportOption, { borderBottomColor: colors.border }]} onPress={onPress}>
      <View style={styles.supportLeft}>
        <View style={[styles.supportIcon, { backgroundColor: `${color}20` }]}>
          <Icon name={icon} size={24} color={color} />
        </View>
        <View style={styles.supportTextContainer}>
          <Text style={[styles.supportTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.supportDescription, { color: colors.textSecondary }]}>{description}</Text>
        </View>
      </View>
      <Icon name="chevron-right" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  const QuickLink = ({ icon, title, onPress }) => (
    <TouchableOpacity style={[styles.quickLink, { backgroundColor: colors.surface }]} onPress={onPress}>
      <Icon name={icon} size={20} color={colors.primary} />
      <Text style={[styles.quickLinkText, { color: colors.primary }]}>{title}</Text>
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
    },
    welcomeSection: {
      alignItems: 'center',
      paddingVertical: 32,
      paddingHorizontal: 20,
      backgroundColor: colors.surface,
      borderRadius: 16,
      marginBottom: 32,
    },
    welcomeIcon: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: `${colors.primary}20`,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    welcomeTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    welcomeDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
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
    quickLinks: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    quickLink: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      marginBottom: 12,
      width: '48%',
    },
    quickLinkText: {
      fontWeight: '500',
      marginLeft: 8,
    },
    supportCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    supportOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
    },
    supportLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    supportIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    supportTextContainer: {
      flex: 1,
    },
    supportTitle: {
      fontSize: 16,
      fontWeight: '500',
      marginBottom: 2,
    },
    supportDescription: {
      fontSize: 12,
    },
    emergencyCard: {
      backgroundColor: `${colors.error}10`,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: `${colors.error}30`,
      padding: 20,
    },
    emergencyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    emergencyTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.error,
      marginLeft: 8,
    },
    emergencyDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 16,
      lineHeight: 20,
    },
    emergencyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.error,
      paddingVertical: 12,
      borderRadius: 8,
    },
    emergencyButtonText: {
      color: '#FFFFFF',
      fontWeight: '600',
      marginLeft: 8,
    },
    businessHours: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 20,
    },
    businessHoursTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    hoursList: {
      gap: 8,
    },
    hourItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    hourDay: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '500',
    },
    hourTime: {
      fontSize: 14,
      color: colors.textSecondary,
    },
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        <View style={styles.welcomeSection}>
          <View style={styles.welcomeIcon}>
            <Icon name="support-agent" size={32} color={colors.primary} />
          </View>
          <Text style={styles.welcomeTitle}>How can we help you?</Text>
          <Text style={styles.welcomeDescription}>
            We're here to assist you with any questions or issues you may have.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Help</Text>
          <View style={styles.quickLinks}>
            <QuickLink
              icon="help"
              title="FAQs"
              onPress={handleOpenFAQ}
            />
            <QuickLink
              icon="bug-report"
              title="Report a Bug"
              onPress={handleReportIssue}
            />
            <QuickLink
              icon="video-library"
              title="Tutorials"
              onPress={() => Alert.alert('Tutorials', 'Video tutorials coming soon.')}
            />
            <QuickLink
              icon="description"
              title="User Guide"
              onPress={() => Alert.alert('User Guide', 'Complete user guide available soon.')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get Support</Text>
          <View style={styles.supportCard}>
            <SupportOption
              icon="chat"
              title="Live Chat"
              description="Chat with our support team in real-time"
              onPress={() => Alert.alert('Live Chat', 'Live chat support will be available during business hours.')}
              color="#34C759"
            />
            
            <SupportOption
              icon="email"
              title="Email Support"
              description="Send us an email and we'll respond within 24 hours"
              onPress={handleContactSupport}
              color="#FF9500"
            />
            
            <SupportOption
              icon="call"
              title="Phone Support"
              description="Speak directly with our support team"
              onPress={handleContactSupport}
              color="#5856D6"
            />
            
            <SupportOption
              icon="forum"
              title="Community Forum"
              description="Get help from other InFost users"
              onPress={() => Alert.alert('Community Forum', 'Join our community forum to connect with other users.')}
              color="#AF52DE"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resources</Text>
          <View style={styles.supportCard}>
            <SupportOption
              icon="article"
              title="Knowledge Base"
              description="Detailed articles and documentation"
              onPress={() => Alert.alert('Knowledge Base', 'Access our comprehensive knowledge base.')}
              color="#8E8E93"
            />
            
            <SupportOption
              icon="school"
              title="Training & Webinars"
              description="Learn how to get the most out of InFost"
              onPress={() => Alert.alert('Training', 'Upcoming training sessions and webinars.')}
              color="#FF2D55"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contact</Text>
          <View style={styles.emergencyCard}>
            <View style={styles.emergencyHeader}>
              <Icon name="warning" size={24} color={colors.error} />
              <Text style={styles.emergencyTitle}>Urgent Support</Text>
            </View>
            <Text style={styles.emergencyDescription}>
              For critical issues requiring immediate attention outside of business hours.
            </Text>
            <TouchableOpacity style={styles.emergencyButton} onPress={handleContactSupport}>
              <Icon name="phone" size={20} color="#FFFFFF" />
              <Text style={styles.emergencyButtonText}>Contact Emergency Support</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.businessHours}>
          <Text style={styles.businessHoursTitle}>Support Hours</Text>
          <View style={styles.hoursList}>
            <View style={styles.hourItem}>
              <Text style={styles.hourDay}>Monday - Friday</Text>
              <Text style={styles.hourTime}>9:00 AM - 6:00 PM EST</Text>
            </View>
            <View style={styles.hourItem}>
              <Text style={styles.hourDay}>Saturday</Text>
              <Text style={styles.hourTime}>10:00 AM - 2:00 PM EST</Text>
            </View>
            <View style={styles.hourItem}>
              <Text style={styles.hourDay}>Sunday</Text>
              <Text style={styles.hourTime}>Closed</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default HelpSupportScreen;