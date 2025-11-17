import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ImageBackground,
  StatusBar,
  Linking,
  Image,
  ActivityIndicator,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';

const ProfileScreen = ({ navigation }) => {
  const user = auth.currentUser;
  const [userRole, setUserRole] = useState(USER_ROLES.USER);
  const [localProfileImage, setLocalProfileImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const { colors, isDarkMode } = useTheme();

  useEffect(() => {
    // Fetch user role and profile image
    const fetchUserData = async () => {
      if (user) {
        try {
          // Fetch user role
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || USER_ROLES.USER);
          }

          // Load local profile image
          try {
            const savedImage = await AsyncStorage.getItem(`profileImage_${user.uid}`);
            if (savedImage) {
              setLocalProfileImage(savedImage);
            }
          } catch (imageError) {
            console.error('Error loading local profile image:', imageError);
            // Continue even if profile image fails to load
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  // Function to open Google Maps with Trinidad, Bohol
  const openGoogleMaps = () => {
    const latitude = 10.0790;
    const longitude = 124.3430;
    const label = 'Trinidad, Bohol, Philippines';
    
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}&query_place_id=${encodeURIComponent(label)}`;
    
    Linking.openURL(url).catch(err => {
      Alert.alert('Error', 'Failed to open Google Maps');
      console.error('Error opening maps:', err);
    });
  };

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

  // Create styles using current theme
  const styles = createStyles(colors, isDarkMode);

  // Show loading while fetching user data
  if (loading) {
    return (
      <ImageBackground 
        source={require('../../assets/Infost.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </ImageBackground>
    );
  }

  // Show message if no user is logged in (shouldn't happen normally)
  if (!user) {
    return (
      <ImageBackground 
        source={require('../../assets/Infost.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.noUserContainer}>
          <Icon name="error" size={64} color={colors.error} />
          <Text style={styles.noUserText}>No user logged in</Text>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>Go to Login</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.overlay}>
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
                {localProfileImage ? (
                  <Image 
                    source={{ uri: localProfileImage }} 
                    style={styles.avatarImage}
                  />
                ) : user?.photoURL ? (
                  <Image 
                    source={{ uri: user.photoURL }} 
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatar}>
                    <Icon name="account-circle" size={80} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>
              <View style={styles.verifiedBadge}>
                <Icon name="verified" size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.name}>{user?.displayName || 'User'}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            
            {/* User Role Display */}
            <View style={[
              styles.roleBadge, 
              userRole === USER_ROLES.ADMIN ? styles.adminBadge : styles.userBadge
            ]}>
              <Icon 
                name={userRole === USER_ROLES.ADMIN ? "admin-panel-settings" : "person"} 
                size={14} 
                color={userRole === USER_ROLES.ADMIN ? "#FFFFFF" : colors.primary} 
              />
              <Text style={[
                styles.roleText,
                userRole === USER_ROLES.ADMIN ? styles.adminRoleText : styles.userRoleText
              ]}>
                {userRole === USER_ROLES.ADMIN ? 'Administrator' : 'User'}
              </Text>
            </View>
            
            <View style={styles.memberSince}>
              <Icon name="calendar-today" size={12} color={colors.textSecondary} />
              <Text style={styles.memberSinceText}>
                Member since {user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}
              </Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            {/* Edit Profile */}
            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={() => navigation.navigate('EditProfile')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.primary }]}>
                <Icon name="edit" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Edit</Text>
            </TouchableOpacity>

            {/* Change Password */}
            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={() => navigation.navigate('SecuritySettings')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#4CAF50' }]}>
                <Icon name="vpn-key" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Password</Text>
            </TouchableOpacity>

            {/* Map */}
            <TouchableOpacity 
              style={styles.quickAction} 
              onPress={openGoogleMaps}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#F44336' }]}>
                <Icon name="map" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionText}>Trinidad Map</Text>
            </TouchableOpacity>
          </View>

          {/* Main Menu Sections */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Account Management</Text>
            <View style={styles.menuCard}>
              {/* Edit Profile */}
              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => navigation.navigate('EditProfile')}
              >
                <View style={styles.menuItemLeft}>
                  <View style={[styles.menuIcon, { backgroundColor: `${colors.primary}20` }]}>
                    <Icon name="person" size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.menuText}>Edit Profile</Text>
                    <Text style={styles.menuSubtext}>Update your personal information</Text>
                  </View>
                </View>
                <Icon name="chevron-right" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              {/* Change Password */}
              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => navigation.navigate('SecuritySettings')}
              >
                <View style={styles.menuItemLeft}>
                  <View style={[styles.menuIcon, { backgroundColor: 'rgba(76, 175, 80, 0.2)' }]}>
                    <Icon name="vpn-key" size={20} color="#4CAF50" />
                  </View>
                  <View>
                    <Text style={styles.menuText}>Change Password</Text>
                    <Text style={styles.menuSubtext}>Update your account password</Text>
                  </View>
                </View>
                <Icon name="chevron-right" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Admin Tools Section - Only visible to admins */}
          {userRole === USER_ROLES.ADMIN && (
            <View style={styles.menuSection}>
              <Text style={styles.sectionTitle}>Admin Tools</Text>
              <View style={styles.menuCard}>
                <TouchableOpacity 
                  style={styles.menuItem} 
                  onPress={() => navigation.navigate('UserList')}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={[styles.menuIcon, { backgroundColor: `${colors.primary}20` }]}>
                      <Icon name="people" size={20} color={colors.primary} />
                    </View>
                    <View>
                      <Text style={styles.menuText}>All Users</Text>
                      <Text style={styles.menuSubtext}>View and manage all application users</Text>
                    </View>
                  </View>
                  <Icon name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Logout Section */}
          <View style={styles.logoutSection}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Icon name="logout" size={20} color={colors.error} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

// Move styles outside the component
const createStyles = (colors, isDarkMode) => StyleSheet.create({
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
    backgroundColor: isDarkMode ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 249, 250, 0.95)',
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDarkMode ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 249, 250, 0.95)',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text,
  },
  noUserContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDarkMode ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 249, 250, 0.95)',
    padding: 20,
  },
  noUserText: {
    fontSize: 18,
    color: colors.text,
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: colors.card,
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
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.card,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: colors.card,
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
    color: colors.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 8,
    textAlign: 'center',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  adminBadge: {
    backgroundColor: colors.primary,
  },
  userBadge: {
    backgroundColor: `${colors.primary}20`,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  adminRoleText: {
    color: '#FFFFFF',
  },
  userRoleText: {
    color: colors.primary,
  },
  memberSince: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  memberSinceText: {
    fontSize: 12,
    color: colors.textSecondary,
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
    color: colors.textSecondary,
    fontWeight: '500',
  },
  menuSection: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    marginLeft: 4,
  },
  menuCard: {
    backgroundColor: colors.card,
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
    borderBottomColor: colors.border,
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
    color: colors.text,
    fontWeight: '500',
  },
  menuSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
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
    backgroundColor: colors.card,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.error,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutText: {
    fontSize: 16,
    color: colors.error,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ProfileScreen;