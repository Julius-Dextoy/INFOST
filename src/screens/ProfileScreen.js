import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ImageBackground,
  StatusBar,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ProfileScreen = ({ navigation }) => {
  const user = auth.currentUser;

  const handleLogout = () => {
    Alert.alert(
      'Confirm Sign Out',
      'Are you sure you want to sign out of your account?',
      [
        { 
          text: 'Cancel', 
          style: 'cancel',
        },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'About InFost',
      `InFost v1.0.0\n\nA modern announcement platform for communities and organizations.\n\n🔒 Secure & Reliable\n📱 User-Friendly Interface\n🌐 Real-time Updates\n\nBuilt with cutting-edge technology to keep you connected.`,
      [{ text: 'Close', style: 'default' }]
    );
  };

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.overlay}>
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Icon name="account-circle" size={80} color="#FFFFFF" />
              </View>
              <View style={styles.verifiedBadge}>
                <Icon name="verified" size={16} color="#007AFF" />
              </View>
            </View>
            <Text style={styles.name}>{user?.displayName || 'User'}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={styles.memberSince}>
              <Icon name="calendar-today" size={12} color="#6C757D" />
              <Text style={styles.memberSinceText}>
                Member since {user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}
              </Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={() => navigation.navigate('EditProfile')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#007AFF' }]}>
                <Icon name="edit" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={() => navigation.navigate('SecuritySettings')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#34C759' }]}>
                <Icon name="security" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Security</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={() => navigation.navigate('NotificationSettings')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FF9500' }]}>
                <Icon name="notifications" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Alerts</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={() => navigation.navigate('AppSettings')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#5856D6' }]}>
                <Icon name="settings" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Settings</Text>
            </TouchableOpacity>
          </View>

          {/* Main Menu Sections */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Account Management</Text>
            <View style={styles.menuCard}>
              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => navigation.navigate('EditProfile')}
              >
                <View style={styles.menuItemLeft}>
                  <View style={[styles.menuIcon, { backgroundColor: 'rgba(0, 122, 255, 0.1)' }]}>
                    <Icon name="person" size={20} color="#007AFF" />
                  </View>
                  <View>
                    <Text style={styles.menuText}>Edit Profile</Text>
                    <Text style={styles.menuSubtext}>Update your personal information</Text>
                  </View>
                </View>
                <Icon name="chevron-right" size={20} color="#BDC3C7" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => navigation.navigate('SecuritySettings')}
              >
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(52, 199, 89, 0.1)' }]}>
                  <Icon name="lock" size={20} color="#34C759" />
                </View>
                <View>
                  <Text style={styles.menuText}>Security Settings</Text>
                  <Text style={styles.menuSubtext}>Password, privacy, and security</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#BDC3C7" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => navigation.navigate('NotificationSettings')}
              >
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(255, 149, 0, 0.1)' }]}>
                  <Icon name="notifications" size={20} color="#FF9500" />
                </View>
                <View>
                  <Text style={styles.menuText}>Notifications</Text>
                  <Text style={styles.menuSubtext}>Manage alerts and preferences</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#BDC3C7" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Support & Information</Text>
            <View style={styles.menuCard}>
              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => navigation.navigate('HelpSupport')}
              >
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(255, 45, 85, 0.1)' }]}>
                  <Icon name="support-agent" size={20} color="#FF2D55" />
                </View>
                <View>
                  <Text style={styles.menuText}>Help & Support</Text>
                  <Text style={styles.menuSubtext}>Get help and contact support</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#BDC3C7" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={handleAbout}
              >
                <View style={[styles.menuIcon, { backgroundColor: 'rgba(142, 142, 147, 0.1)' }]}>
                  <Icon name="info" size={20} color="#8E8E93" />
                </View>
                <View>
                  <Text style={styles.menuText}>About InFost</Text>
                  <Text style={styles.menuSubtext}>App information and version</Text>
                </View>
                <Icon name="chevron-right" size={20} color="#BDC3C7" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Logout Section */}
          <View style={styles.logoutSection}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Icon name="logout" size={20} color="#FF3B30" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(248, 249, 250, 0.95)',
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1D1D1F',
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 8,
    textAlign: 'center',
  },
  memberSince: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  memberSinceText: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 4,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionText: {
    fontSize: 12,
    color: '#6C757D',
    fontWeight: '500',
  },
  menuSection: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1D1D1F',
    marginBottom: 12,
    marginLeft: 4,
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#1D1D1F',
    fontWeight: '500',
  },
  menuSubtext: {
    fontSize: 12,
    color: '#6C757D',
    marginTop: 2,
  },
  logoutSection: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FF3B30',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutText: {
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ProfileScreen;