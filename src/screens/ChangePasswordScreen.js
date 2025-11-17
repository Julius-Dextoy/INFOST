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
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useTheme } from '../context/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ChangePasswordScreen = ({ navigation }) => {
  const user = auth.currentUser;
  const { colors, isDarkMode } = useTheme();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangePassword = async () => {
    Keyboard.dismiss();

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
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      
      Alert.alert('Success', 'Password updated successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]);
      
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      console.error('Change password error:', error);
      if (error.code === 'auth/wrong-password') {
        Alert.alert('Authentication Failed', 'Current password is incorrect');
      } else if (error.code === 'auth/requires-recent-login') {
        Alert.alert('Security Required', 'Please log in again to change your password');
      } else if (error.code === 'auth/weak-password') {
        Alert.alert('Weak Password', 'The new password is too weak. Please choose a stronger password.');
      } else {
        Alert.alert('Update Failed', 'Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Password requirements check
  const passwordRequirements = [
    { id: 1, text: 'At least 6 characters', met: newPassword.length >= 6 },
    { id: 2, text: 'Passwords match', met: newPassword === confirmNewPassword && newPassword.length > 0 },
  ];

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
      flex: 1,
      padding: 20,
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
    card: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
      backgroundColor: colors.surface,
    },
    input: {
      flex: 1,
      fontSize: 16,
      marginLeft: 8,
      marginRight: 8,
      padding: 0,
      color: colors.text,
      includeFontPadding: false,
    },
    visibilityButton: {
      padding: 4,
    },
    requirementsList: {
      marginTop: 8,
      marginBottom: 20,
    },
    requirementItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    requirementText: {
      fontSize: 12,
      marginLeft: 6,
    },
    requirementMet: {
      color: colors.success,
    },
    requirementNotMet: {
      color: colors.textSecondary,
    },
    buttonContainer: {
      marginTop: 'auto',
      paddingBottom: 20,
    },
    changeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.success,
      paddingVertical: 16,
      borderRadius: 12,
      marginTop: 8,
    },
    changeButtonDisabled: {
      backgroundColor: colors.textSecondary,
    },
    changeButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 8,
    },
    cancelButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      paddingVertical: 16,
      borderRadius: 12,
      marginTop: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cancelButtonText: {
      color: colors.textSecondary,
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 8,
    },
  });

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Update Your Password</Text>
          <View style={styles.card}>
            {/* Current Password Input */}
            <View style={styles.inputContainer}>
              <Icon name="vpn-key" size={20} color={colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Current Password"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showCurrentPassword}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                autoComplete="password"
                autoCapitalize="none"
                autoCorrect={false}
                enablesReturnKeyAutomatically={true}
                returnKeyType="next"
              />
              <TouchableOpacity 
                onPress={() => setShowCurrentPassword(!showCurrentPassword)} 
                style={styles.visibilityButton}
              >
                <Icon 
                  name={showCurrentPassword ? "visibility-off" : "visibility"} 
                  size={20} 
                  color={colors.textSecondary} 
                />
              </TouchableOpacity>
            </View>
            
            {/* New Password Input */}
            <View style={styles.inputContainer}>
              <Icon name="lock-reset" size={20} color={colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="New Password (min. 6 characters)"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showNewPassword}
                value={newPassword}
                onChangeText={setNewPassword}
                autoComplete="password"
                autoCapitalize="none"
                autoCorrect={false}
                enablesReturnKeyAutomatically={true}
                returnKeyType="next"
              />
              <TouchableOpacity 
                onPress={() => setShowNewPassword(!showNewPassword)} 
                style={styles.visibilityButton}
              >
                <Icon 
                  name={showNewPassword ? "visibility-off" : "visibility"} 
                  size={20} 
                  color={colors.textSecondary} 
                />
              </TouchableOpacity>
            </View>
            
            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Icon name="lock-outline" size={20} color={colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Confirm New Password"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showConfirmPassword}
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                autoComplete="password"
                autoCapitalize="none"
                autoCorrect={false}
                enablesReturnKeyAutomatically={true}
                returnKeyType="done"
              />
              <TouchableOpacity 
                onPress={() => setShowConfirmPassword(!showConfirmPassword)} 
                style={styles.visibilityButton}
              >
                <Icon 
                  name={showConfirmPassword ? "visibility-off" : "visibility"} 
                  size={20} 
                  color={colors.textSecondary} 
                />
              </TouchableOpacity>
            </View>

            {/* Password Requirements */}
            <View style={styles.requirementsList}>
              <Text style={[styles.requirementText, { color: colors.text, marginBottom: 8, fontWeight: '500' }]}>
                Password Requirements:
              </Text>
              {passwordRequirements.map((req) => (
                <View key={req.id} style={styles.requirementItem}>
                  <Icon 
                    name={req.met ? "check-circle" : "radio-button-unchecked"} 
                    size={14} 
                    color={req.met ? colors.success : colors.textSecondary} 
                  />
                  <Text style={[
                    styles.requirementText,
                    req.met ? styles.requirementMet : styles.requirementNotMet
                  ]}>
                    {req.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.changeButton, loading && styles.changeButtonDisabled]}
            onPress={handleChangePassword}
            disabled={loading || !currentPassword || !newPassword || !confirmNewPassword}
          >
            {loading ? (
              <>
                <Icon name="hourglass-empty" size={20} color="#FFFFFF" />
                <Text style={styles.changeButtonText}>Updating...</Text>
              </>
            ) : (
              <>
                <Icon name="security" size={20} color="#FFFFFF" />
                <Text style={styles.changeButtonText}>Change Password</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Icon name="close" size={20} color={colors.textSecondary} />
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ChangePasswordScreen;