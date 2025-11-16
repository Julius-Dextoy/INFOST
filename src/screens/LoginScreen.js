import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ImageBackground,
  Modal,
  Linking,
  Image,
} from 'react-native';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';
import Icon from 'react-native-vector-icons/MaterialIcons';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Failed to login. Please try again.';
      
      if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      }
      
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setResetEmail(email); // Pre-fill with the email from login form if available
    setResetModalVisible(true);
  };

  const handleSendResetEmail = async () => {
    if (!resetEmail.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(resetEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setResetLoading(true);
    try {
      // Configure the action code settings for email handling
      const actionCodeSettings = {
        url: 'https://infost-app.firebaseapp.com/__/auth/action', // Your Firebase auth domain
        handleCodeInApp: true, // This must be true for mobile apps
        iOS: {
          bundleId: 'com.yourcompany.infost' // Your iOS bundle ID if you have one
        },
        android: {
          packageName: 'com.yourcompany.infost', // Your Android package name
          installApp: false,
          minimumVersion: '12'
        }
      };

      await sendPasswordResetEmail(auth, resetEmail, actionCodeSettings);
      
      Alert.alert(
        'Reset Email Sent! ✅',
        `Password reset instructions have been sent to:\n${resetEmail}\n\nPlease check your inbox AND spam folder.`,
        [
          {
            text: 'Open Gmail',
            onPress: () => {
              Linking.openURL('https://mail.google.com/');
              setResetModalVisible(false);
            }
          },
          {
            text: 'OK',
            onPress: () => setResetModalVisible(false),
            style: 'cancel'
          }
        ]
      );
      
      // Clear the reset email field
      setResetEmail('');
    } catch (error) {
      console.error('Password reset error:', error);
      let errorMessage = 'Failed to send reset email. Please try again.';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address. Please check the email or sign up for a new account.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many reset attempts. Please wait a few minutes and try again.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network connection failed. Please check your internet connection.';
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Password reset is not enabled. Please contact support.';
      }
      
      Alert.alert('Reset Failed', errorMessage);
    } finally {
      setResetLoading(false);
    }
  };

  const handleCloseResetModal = () => {
    setResetModalVisible(false);
    setResetEmail('');
    setResetLoading(false);
  };

  const testEmailDelivery = async () => {
    // This is a test function to verify email delivery
    Alert.alert(
      'Test Email Delivery',
      'This will send a test reset email to verify delivery.',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Send Test',
          onPress: async () => {
            try {
              await sendPasswordResetEmail(auth, resetEmail);
              Alert.alert('Test Sent', 'Check your email inbox and spam folder.');
            } catch (error) {
              Alert.alert('Test Failed', error.message);
            }
          }
        }
      ]
    );
  };

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.overlay}>
            <View style={styles.header}>
              {/* Logo Image filling the entire circle */}
              <View style={styles.logoImageContainer}>
                <Image 
                  source={require('../../assets/Infost.png')}
                  style={styles.logoImage}
                  resizeMode="cover"
                />
              </View>
              <Text style={styles.title}>InFost</Text>
              <Text style={styles.subtitle}>Sign in to your account</Text>
            </View>

            <View style={styles.form}>
              {/* Email Input */}
              <View style={styles.inputContainer}>
                <Icon name="email" size={20} color="#6C757D" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  placeholderTextColor="#6C757D"
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Icon name="lock" size={20} color="#6C757D" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                  placeholderTextColor="#6C757D"
                />
              </View>

              {/* Sign In Button */}
              <TouchableOpacity
                style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                <Icon name="arrow-forward" size={20} color="white" style={styles.buttonIcon} />
                <Text style={styles.loginButtonText}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </Text>
              </TouchableOpacity>

              {/* Forgot Password */}
              <TouchableOpacity
                style={styles.forgotPassword}
                onPress={handleForgotPassword}
              >
                <Icon name="help" size={16} color="#007AFF" />
                <Text style={styles.forgotPasswordText}> Forgot Password?</Text>
              </TouchableOpacity>

              {/* Sign Up Link */}
              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                  <Text style={styles.signupLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={resetModalVisible}
        onRequestClose={handleCloseResetModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Icon name="lock-reset" size={24} color="#007AFF" />
              <Text style={styles.modalTitle}>Reset Password</Text>
            </View>

            <Text style={styles.modalDescription}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>

            <View style={styles.modalInputContainer}>
              <Icon name="email" size={20} color="#6C757D" />
              <TextInput
                style={styles.modalInput}
                placeholder="Enter your email address"
                value={resetEmail}
                onChangeText={setResetEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                placeholderTextColor="#6C757D"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={handleCloseResetModal}
                disabled={resetLoading}
              >
                <Icon name="close" size={16} color="#6C757D" />
                <Text style={styles.cancelButtonText}> Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.resetButton, resetLoading && styles.resetButtonDisabled]}
                onPress={handleSendResetEmail}
                disabled={resetLoading}
              >
                {resetLoading ? (
                  <>
                    <Icon name="hourglass-empty" size={16} color="white" />
                    <Text style={styles.resetButtonText}> Sending...</Text>
                  </>
                ) : (
                  <>
                    <Icon name="send" size={16} color="white" style={styles.buttonIcon} />
                    <Text style={styles.resetButtonText}> Send Reset Link</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Debug Section - Remove in production */}
            <TouchableOpacity 
              style={styles.debugButton}
              onPress={testEmailDelivery}
            >
              <Icon name="build" size={14} color="#856404" />
              <Text style={styles.debugText}> Having issues? Tap here for help</Text>
            </TouchableOpacity>

            <View style={styles.modalTips}>
              <Text style={styles.tipsTitle}>
                <Icon name="info" size={14} color="#2C3E50" /> Email Delivery Tips:
              </Text>
              <View style={styles.tipItem}>
                <Icon name="check-circle" size={14} color="#4ECDC4" />
                <Text style={styles.tipText}> Check your SPAM folder immediately</Text>
              </View>
              <View style={styles.tipItem}>
                <Icon name="check-circle" size={14} color="#4ECDC4" />
                <Text style={styles.tipText}> Search for "Firebase" or "noreply" in your email</Text>
              </View>
              <View style={styles.tipItem}>
                <Icon name="check-circle" size={14} color="#4ECDC4" />
                <Text style={styles.tipText}> The reset link expires in 1 hour</Text>
              </View>
              <View style={styles.tipItem}>
                <Icon name="check-circle" size={14} color="#4ECDC4" />
                <Text style={styles.tipText}> Make sure you're using the same email you registered with</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  // Logo Image Styles - Fills entire circle
  logoImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  logoImage: {
    width: '150%',
    height: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#6C757D',
    marginTop: 8,
  },
  form: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2C3E50',
  },
  loginButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#BDC3C7',
  },
  buttonIcon: {
    marginRight: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  forgotPassword: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  forgotPasswordText: {
    color: '#007AFF',
    fontSize: 14,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  signupText: {
    color: '#6C757D',
    fontSize: 14,
  },
  signupLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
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
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  modalInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2C3E50',
    marginLeft: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  resetButton: {
    backgroundColor: '#007AFF',
  },
  resetButtonDisabled: {
    backgroundColor: '#BDC3C7',
  },
  cancelButtonText: {
    color: '#6C757D',
    fontWeight: '600',
  },
  resetButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  debugButton: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFEAA7',
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  debugText: {
    color: '#856404',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  modalTips: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  tipText: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 6,
    flex: 1,
  },
});

export default LoginScreen;