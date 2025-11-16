import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  StatusBar,
  Modal,
} from 'react-native';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import Icon from 'react-native-vector-icons/MaterialIcons';

const SecuritySettingsScreen = ({ navigation }) => {
  const user = auth.currentUser;
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert('Validation Error', 'Please fill in all password fields');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Security Requirement', 'Password should be at least 6 characters');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert('Validation Error', 'New passwords do not match');
      return;
    }

    if (currentPassword === newPassword) {
      Alert.alert('Security Notice', 'New password must be different from current password');
      return;
    }

    setLoading(true);
    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      
      // Update password
      await updatePassword(user, newPassword);
      
      Alert.alert('Success', 'Password updated successfully!');
      setPasswordModalVisible(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      console.error('Change password error:', error);
      if (error.code === 'auth/wrong-password') {
        Alert.alert('Authentication Failed', 'Current password is incorrect');
      } else if (error.code === 'auth/requires-recent-login') {
        Alert.alert('Security Required', 'Please log in again to change your password');
      } else {
        Alert.alert('Update Failed', 'Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const SecurityOption = ({ icon, title, description, action, isToggle, toggleValue, onToggle }) => (
    <TouchableOpacity style={styles.securityOption} onPress={!isToggle ? action : null}>
      <View style={styles.securityOptionLeft}>
        <View style={[styles.securityIcon, { backgroundColor: getIconColor(icon) }]}>
          <Icon name={icon} size={20} color="#FFFFFF" />
        </View>
        <View style={styles.securityTextContainer}>
          <Text style={styles.securityTitle}>{title}</Text>
          <Text style={styles.securityDescription}>{description}</Text>
        </View>
      </View>
      {isToggle ? (
        <TouchableOpacity
          style={[styles.toggle, toggleValue && styles.toggleActive]}
          onPress={onToggle}
        >
          <View style={[styles.toggleCircle, toggleValue && styles.toggleCircleActive]} />
        </TouchableOpacity>
      ) : (
        <Icon name="chevron-right" size={20} color="#BDC3C7" />
      )}
    </TouchableOpacity>
  );

  const getIconColor = (iconName) => {
    const colors = {
      'vpn-key': '#34C759',
      'fingerprint': '#FF9500',
      'shield': '#5856D6',
      'devices': '#AF52DE',
      'history': '#FF3B30',
    };
    return colors[iconName] || '#007AFF';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#1D1D1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security Settings</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        {/* Password Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Password & Authentication</Text>
          <View style={styles.securityCard}>
            <SecurityOption
              icon="vpn-key"
              title="Change Password"
              description="Update your account password"
              action={() => setPasswordModalVisible(true)}
            />
            
            <SecurityOption
              icon="fingerprint"
              title="Two-Factor Authentication"
              description="Add an extra layer of security"
              isToggle
              toggleValue={twoFactorEnabled}
              onToggle={() => setTwoFactorEnabled(!twoFactorEnabled)}
            />
            
            <SecurityOption
              icon="shield"
              title="Security Questions"
              description="Set up security questions for recovery"
              action={() => Alert.alert('Coming Soon', 'This feature will be available soon.')}
            />
          </View>
        </View>

        {/* Session Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session Management</Text>
          <View style={styles.securityCard}>
            <SecurityOption
              icon="devices"
              title="Active Sessions"
              description="Manage your logged-in devices"
              action={() => Alert.alert('Active Sessions', 'View and manage your active sessions.')}
            />
            
            <SecurityOption
              icon="history"
              title="Login History"
              description="Review your account activity"
              action={() => Alert.alert('Login History', 'View your recent login activity.')}
            />
          </View>
        </View>

        {/* Privacy Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy Settings</Text>
          <View style={styles.securityCard}>
            <SecurityOption
              icon="visibility"
              title="Profile Visibility"
              description="Control who can see your profile"
              action={() => Alert.alert('Profile Visibility', 'Manage your profile visibility settings.')}
            />
            
            <SecurityOption
              icon="data-usage"
              title="Data & Privacy"
              description="Manage your data preferences"
              action={() => Alert.alert('Data & Privacy', 'Control your data and privacy settings.')}
            />
          </View>
        </View>
      </View>

      {/* Change Password Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={passwordModalVisible}
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Icon name="lock" size={24} color="#34C759" />
              <Text style={styles.modalTitle}>Change Password</Text>
            </View>
            <Text style={styles.modalDescription}>Secure your account with a new password</Text>
            
            <View style={styles.modalInputContainer}>
              <Icon name="vpn-key" size={20} color="#6C757D" />
              <TextInput
                style={styles.modalInput}
                placeholder="Current Password"
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
                autoComplete="password"
              />
            </View>
            <View style={styles.modalInputContainer}>
              <Icon name="lock-reset" size={20} color="#6C757D" />
              <TextInput
                style={styles.modalInput}
                placeholder="New Password (min. 6 characters)"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
                autoComplete="new-password"
              />
            </View>
            <View style={styles.modalInputContainer}>
              <Icon name="lock-outline" size={20} color="#6C757D" />
              <TextInput
                style={styles.modalInput}
                placeholder="Confirm New Password"
                secureTextEntry
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                autoComplete="new-password"
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setPasswordModalVisible(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmNewPassword('');
                }}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, loading && styles.saveButtonDisabled]}
                onPress={handleChangePassword}
                disabled={loading}
              >
                {loading ? (
                  <Text style={styles.saveButtonText}>Updating...</Text>
                ) : (
                  <>
                    <Icon name="security" size={16} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}> Update</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  securityCard: {
    backgroundColor: '#FBFBFD',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    overflow: 'hidden',
  },
  securityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  securityOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  securityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  securityTextContainer: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D1D1F',
    marginBottom: 2,
  },
  securityDescription: {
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
    backgroundColor: '#34C759',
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1D1D1F',
    marginLeft: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: '#6C757D',
    marginBottom: 20,
    lineHeight: 20,
  },
  modalInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#FBFBFD',
  },
  modalInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    color: '#1D1D1F',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 6,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  saveButton: {
    backgroundColor: '#34C759',
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    backgroundColor: '#BDC3C7',
    shadowColor: '#BDC3C7',
  },
  cancelButtonText: {
    color: '#6C757D',
    fontWeight: '600',
    fontSize: 16,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default SecuritySettingsScreen;