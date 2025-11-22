import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  StatusBar,
  FlatList,
  ActivityIndicator,
  TextInput,
  Image,
} from 'react-native';
import { db, auth } from '../config/firebase';
import { collection, getDocs, deleteDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';

const UserListScreen = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserRole, setCurrentUserRole] = useState(USER_ROLES.USER);
  const [actionUserId, setActionUserId] = useState(null);
  const { colors, isDarkMode } = useTheme();

  useEffect(() => {
    fetchUsers();
    checkCurrentUserRole();
  }, []);

  const checkCurrentUserRole = async () => {
    const user = auth.currentUser;
    if (user) {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setCurrentUserRole(userDoc.data().role || USER_ROLES.USER);
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
      }
    }
  };

  const fetchUsers = async () => {
    try {
      const usersCollection = collection(db, 'users');
      const userSnapshot = await getDocs(usersCollection);
      const usersList = userSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        displayName: doc.data().displayName || doc.data().name || 'User',
        email: doc.data().email || 'No email',
        photoURL: doc.data().photoURL || doc.data().profileImage || null,
        disabled: doc.data().disabled || false,
      }));
      
      setUsers(usersList);
    } catch (error) {
      console.error('Error fetching users:', error);
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // Get user initials for avatar fallback
  const getUserInitials = (user) => {
    const name = user.displayName || 'User';
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
  };

  // Get avatar color based on user ID
  const getAvatarColor = (userId) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    const index = userId.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const handleDisableUser = (user) => {
    if (currentUserRole !== USER_ROLES.ADMIN) {
      Alert.alert('Access Denied', 'Only administrators can disable user accounts.');
      return;
    }

    // Prevent admin from disabling themselves
    if (user.id === auth.currentUser?.uid) {
      Alert.alert('Error', 'You cannot disable your own account.');
      return;
    }

    const action = user.disabled ? 'enable' : 'disable';
    const actionText = user.disabled ? 'enable' : 'disable';

    Alert.alert(
      `${action === 'enable' ? 'Enable' : 'Disable'} User Account`,
      `Are you sure you want to ${actionText} ${user.displayName}'s account?${
        action === 'disable' ? '\n\nThe user will not be able to log in until their account is re-enabled.' : ''
      }`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action === 'enable' ? 'Enable' : 'Disable',
          style: action === 'disable' ? 'destructive' : 'default',
          onPress: () => confirmDisableUser(user, !user.disabled)
        }
      ]
    );
  };

  const confirmDisableUser = async (user, disabled) => {
    setActionUserId(user.id);
    try {
      await updateDoc(doc(db, 'users', user.id), {
        disabled: disabled,
        updatedAt: new Date()
      });

      const action = disabled ? 'disabled' : 'enabled';
      Alert.alert('Success', `User account has been ${action} successfully.`);
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error('Error updating user:', error);
      Alert.alert('Error', `Failed to ${disabled ? 'disable' : 'enable'} user account. Please try again.`);
    } finally {
      setActionUserId(null);
    }
  };

  const promoteToAdmin = async (user) => {
    if (currentUserRole !== USER_ROLES.ADMIN) {
      Alert.alert('Access Denied', 'Only administrators can promote users.');
      return;
    }

    // Prevent promoting yourself
    if (user.id === auth.currentUser?.uid) {
      Alert.alert('Error', 'You cannot change your own role.');
      return;
    }

    setActionUserId(user.id);
    try {
      await updateDoc(doc(db, 'users', user.id), {
        role: USER_ROLES.ADMIN,
        updatedAt: new Date()
      });
      Alert.alert('Success', 'User has been promoted to administrator.');
      fetchUsers();
    } catch (error) {
      console.error('Error promoting user:', error);
      Alert.alert('Error', 'Failed to promote user. Please try again.');
    } finally {
      setActionUserId(null);
    }
  };

  const demoteToUser = async (user) => {
    if (currentUserRole !== USER_ROLES.ADMIN) {
      Alert.alert('Access Denied', 'Only administrators can demote users.');
      return;
    }

    // Prevent demoting yourself
    if (user.id === auth.currentUser?.uid) {
      Alert.alert('Error', 'You cannot change your own role.');
      return;
    }

    setActionUserId(user.id);
    try {
      await updateDoc(doc(db, 'users', user.id), {
        role: USER_ROLES.USER,
        updatedAt: new Date()
      });
      Alert.alert('Success', 'User has been demoted to regular user.');
      fetchUsers();
    } catch (error) {
      console.error('Error demoting user:', error);
      Alert.alert('Error', 'Failed to demote user. Please try again.');
    } finally {
      setActionUserId(null);
    }
  };

  // NEW: Delete user function
  const deleteUser = async (user) => {
    if (currentUserRole !== USER_ROLES.ADMIN) {
      Alert.alert('Access Denied', 'Only administrators can delete users.');
      return;
    }

    // Prevent deleting yourself
    if (user.id === auth.currentUser?.uid) {
      Alert.alert('Error', 'You cannot delete your own account.');
      return;
    }

    setActionUserId(user.id);
    try {
      await deleteDoc(doc(db, 'users', user.id));
      Alert.alert('Success', 'User has been deleted successfully.');
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error('Error deleting user:', error);
      Alert.alert('Error', 'Failed to delete user. Please try again.');
    } finally {
      setActionUserId(null);
    }
  };

  const showRoleConfirmation = (user, action) => {
    const actionText = action === 'promote' ? 'promote to administrator' : 'demote to regular user';
    const actionTitle = action === 'promote' ? 'Promote to Admin' : 'Demote to User';
    
    Alert.alert(
      actionTitle,
      `Are you sure you want to ${actionText} ${user.displayName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action === 'promote' ? 'Promote' : 'Demote',
          onPress: () => action === 'promote' ? promoteToAdmin(user) : demoteToUser(user)
        }
      ]
    );
  };

  // NEW: Show delete confirmation
  const showDeleteConfirmation = (user) => {
    Alert.alert(
      'Delete User Account',
      `Are you sure you want to permanently delete ${user.displayName}'s account?\n\nThis action cannot be undone and will remove all user data from the system.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteUser(user)
        }
      ]
    );
  };

  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderUserItem = ({ item: user }) => {
    const avatarColor = getAvatarColor(user.id);
    const userInitials = getUserInitials(user);
    const isUpdating = actionUserId === user.id;

    return (
      <View style={[
        styles.userCard,
        user.disabled && styles.disabledUserCard
      ]}>
        <View style={styles.userInfo}>
          <View style={styles.avatarContainer}>
            {user.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={[
                styles.avatarImage,
                user.disabled && styles.disabledAvatar
              ]} />
            ) : (
              <View style={[
                styles.avatarFallback, 
                { backgroundColor: avatarColor },
                user.disabled && styles.disabledAvatar
              ]}>
                <Text style={styles.avatarText}>{userInitials}</Text>
              </View>
            )}
            {user.disabled && (
              <View style={styles.disabledOverlay}>
                <Icon name="block" size={20} color="#FFFFFF" />
              </View>
            )}
          </View>
          <View style={styles.userDetails}>
            <Text style={[
              styles.userName,
              user.disabled && styles.disabledText
            ]}>{user.displayName}</Text>
            <Text style={[
              styles.userEmail,
              user.disabled && styles.disabledText
            ]}>{user.email}</Text>
            <View style={styles.badgeContainer}>
              <View style={[
                styles.roleBadge,
                user.role === USER_ROLES.ADMIN ? styles.adminBadge : styles.userBadge,
                user.disabled && styles.disabledBadge
              ]}>
                <Icon 
                  name={user.role === USER_ROLES.ADMIN ? "admin-panel-settings" : "person"} 
                  size={12} 
                  color={user.disabled ? "#999999" : (user.role === USER_ROLES.ADMIN ? "#FFFFFF" : colors.primary)} 
                />
                <Text style={[
                  styles.roleText,
                  user.role === USER_ROLES.ADMIN ? styles.adminRoleText : styles.userRoleText,
                  user.disabled && styles.disabledRoleText
                ]}>
                  {user.role === USER_ROLES.ADMIN ? 'Administrator' : 'User'}
                </Text>
              </View>
              {user.disabled && (
                <View style={styles.disabledStatusBadge}>
                  <Icon name="block" size={10} color="#FFFFFF" />
                  <Text style={styles.disabledStatusText}>Disabled</Text>
                </View>
              )}
            </View>
          </View>
        </View>
        
        {currentUserRole === USER_ROLES.ADMIN && user.id !== auth.currentUser?.uid && (
          <View style={styles.actionButtons}>
            <View style={styles.primaryActions}>
              {user.role === USER_ROLES.ADMIN ? (
                <TouchableOpacity 
                  style={[styles.actionButton, styles.demoteButton, isUpdating && styles.buttonDisabled]}
                  onPress={() => showRoleConfirmation(user, 'demote')}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Icon name="arrow-downward" size={16} color="#FFFFFF" />
                      <Text style={styles.actionButtonText}>Demote</Text>
                    </>
                  )}
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={[styles.actionButton, styles.promoteButton, isUpdating && styles.buttonDisabled]}
                  onPress={() => showRoleConfirmation(user, 'promote')}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Icon name="arrow-upward" size={16} color="#FFFFFF" />
                      <Text style={styles.actionButtonText}>Promote</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={[
                  styles.actionButton, 
                  user.disabled ? styles.enableButton : styles.disableButton,
                  isUpdating && styles.buttonDisabled
                ]}
                onPress={() => handleDisableUser(user)}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Icon name={user.disabled ? "check-circle" : "block"} size={16} color="#FFFFFF" />
                    <Text style={styles.actionButtonText}>
                      {user.disabled ? 'Enable' : 'Disable'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
            
            {/* NEW: Delete button */}
            <TouchableOpacity 
              style={[styles.deleteButton, isUpdating && styles.buttonDisabled]}
              onPress={() => showDeleteConfirmation(user)}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Icon name="delete" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  // Create styles using current theme
  const styles = createStyles(colors, isDarkMode);

  if (loading) {
    return (
      <ImageBackground 
        source={require('../../assets/Infost.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading users...</Text>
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
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} translucent />
      <View style={styles.container}>
        <View style={styles.overlay}>
          <View style={styles.header}>
            <Text style={styles.title}>All Users</Text>
            <Text style={styles.subtitle}>Manage user accounts and permissions</Text>
            <View style={styles.searchContainer}>
              <Icon name="search" size={20} color={colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search users by name or email..."
                placeholderTextColor={colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Icon name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.statsContainer}>
              <Text style={styles.statsText}>
                {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
                {searchQuery ? ` for "${searchQuery}"` : ''}
              </Text>
            </View>

            {filteredUsers.length === 0 ? (
              <View style={styles.emptyState}>
                <Icon name="people-outline" size={64} color={colors.textSecondary} />
                <Text style={styles.emptyStateText}>
                  {searchQuery ? 'No users found matching your search' : 'No users found'}
                </Text>
                {searchQuery ? (
                  <TouchableOpacity 
                    style={styles.clearSearchButton}
                    onPress={() => setSearchQuery('')}
                  >
                    <Text style={styles.clearSearchText}>Clear Search</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : (
              <FlatList
                data={filteredUsers}
                renderItem={renderUserItem}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
              />
            )}
          </View>
        </View>
      </View>
    </ImageBackground>
  );
};

// Updated styles with delete button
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
  },
  header: {
    backgroundColor: colors.card,
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    marginLeft: 8,
    marginRight: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    marginBottom: 16,
  },
  statsText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 20,
  },
  userCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  disabledUserCard: {
    backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
    borderColor: '#FF6B6B',
    borderWidth: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarFallback: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledAvatar: {
    opacity: 0.5,
  },
  disabledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  disabledText: {
    color: colors.textSecondary,
    opacity: 0.6,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  adminBadge: {
    backgroundColor: colors.primary,
  },
  userBadge: {
    backgroundColor: `${colors.primary}20`,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  disabledBadge: {
    opacity: 0.5,
  },
  disabledStatusBadge: {
    backgroundColor: '#FF6B6B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
  },
  adminRoleText: {
    color: '#FFFFFF',
  },
  userRoleText: {
    color: colors.primary,
  },
  disabledRoleText: {
    color: '#999999',
  },
  disabledStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
    minWidth: 80,
    justifyContent: 'center',
  },
  promoteButton: {
    backgroundColor: '#4CAF50',
  },
  demoteButton: {
    backgroundColor: '#FF9800',
  },
  disableButton: {
    backgroundColor: '#F44336',
  },
  enableButton: {
    backgroundColor: '#4CAF50',
  },
  // NEW: Delete button styles
  deleteButton: {
    backgroundColor: '#DC3545',
    padding: 10,
    borderRadius: 8,
    minWidth: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.text,
    marginTop: 16,
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  clearSearchButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearSearchText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default UserListScreen;