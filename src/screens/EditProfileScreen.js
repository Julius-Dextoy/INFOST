import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  StatusBar,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { updateProfile } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';

const EditProfileScreen = ({ navigation }) => {
  const user = auth.currentUser;
  const [newName, setNewName] = useState(user?.displayName || '');
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { colors, isDarkMode } = useTheme();

  // Load profile image from local storage on component mount
  useEffect(() => {
    loadProfileImage();
  }, []);

  const loadProfileImage = async () => {
    try {
      const savedImage = await AsyncStorage.getItem(`profileImage_${user.uid}`);
      if (savedImage) {
        setProfileImage(savedImage);
      } else if (user?.photoURL) {
        setProfileImage(user.photoURL);
      }
    } catch (error) {
      console.error('Error loading profile image:', error);
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
        Alert.alert('Permission Denied', 'Camera and gallery permissions are required to change profile pictures.');
        return false;
      }
    }
    return true;
  };

  const handleImagePick = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const source = result.assets[0];
        await saveProfileImageLocally(source);
      }
    } catch (error) {
      console.error('Image pick error:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      let result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const source = result.assets[0];
        await saveProfileImageLocally(source);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const saveProfileImageLocally = async (imageAsset) => {
    if (!imageAsset.base64) {
      Alert.alert('Error', 'No image data found');
      return;
    }

    setUploadingImage(true);
    try {
      const base64Data = `data:image/jpeg;base64,${imageAsset.base64}`;
      await AsyncStorage.setItem(`profileImage_${user.uid}`, base64Data);
      setProfileImage(base64Data);
      Alert.alert('Success', 'Profile picture updated successfully!');
    } catch (error) {
      console.error('Save image error:', error);
      Alert.alert('Error', 'Failed to save profile picture: ' + error.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeProfileImage = () => {
    Alert.alert(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(`profileImage_${user.uid}`);
              await updateProfile(user, { photoURL: null });
              await updateDoc(doc(db, 'users', user.uid), {
                photoURL: null,
                updatedAt: new Date(),
              });
              setProfileImage(null);
              Alert.alert('Success', 'Profile picture removed successfully!');
            } catch (error) {
              console.error('Remove image error:', error);
              Alert.alert('Error', 'Failed to remove profile picture: ' + error.message);
            }
          }
        }
      ]
    );
  };

  const showImageOptions = () => {
    Alert.alert(
      'Profile Picture',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: handleImagePick },
        ...(profileImage ? [{ text: 'Remove Current Photo', onPress: removeProfileImage, style: 'destructive' }] : []),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleUpdateProfile = async () => {
    if (!newName.trim()) {
      Alert.alert('Validation Error', 'Please enter a valid name');
      return;
    }

    if (newName.trim() === user?.displayName && profileImage === user?.photoURL) {
      Alert.alert('No Changes', 'No changes detected');
      return;
    }

    setLoading(true);
    try {
      const updateData = {};
      
      if (newName.trim() !== user?.displayName) {
        updateData.displayName = newName.trim();
      }

      if (Object.keys(updateData).length > 0) {
        await updateProfile(user, updateData);

        const firestoreUpdate = {
          name: newName.trim(),
          updatedAt: new Date(),
        };

        await updateDoc(doc(db, 'users', user.uid), firestoreUpdate);
      }

      Alert.alert('Success', 'Profile updated successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Update Failed', 'Failed to update profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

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
    avatarSection: {
      alignItems: 'center',
    },
    avatarContainer: {
      position: 'relative',
      marginBottom: 12,
    },
    avatar: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.border,
    },
    avatarImage: {
      width: 120,
      height: 120,
      borderRadius: 60,
      borderWidth: 2,
      borderColor: colors.border,
    },
    cameraIcon: {
      position: 'absolute',
      bottom: 5,
      right: 5,
      backgroundColor: colors.primary,
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.card,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
    avatarHint: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: 16,
    },
    imageOptions: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 16,
    },
    imageOptionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: `${colors.primary}20`,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      gap: 6,
    },
    disabledButton: {
      opacity: 0.5,
    },
    imageOptionText: {
      color: colors.primary,
      fontWeight: '500',
      fontSize: 14,
    },
    uploadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 12,
      padding: 8,
      backgroundColor: '#FFF3CD',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#FFEAA7',
      gap: 8,
    },
    uploadingText: {
      color: '#856404',
      fontSize: 12,
      fontWeight: '500',
    },
    inputCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingVertical: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: colors.text,
      marginLeft: 12,
      paddingVertical: 4,
    },
    disabledInput: {
      color: colors.textSecondary,
    },
    saveButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: 12,
      marginTop: 8,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    saveButtonDisabled: {
      backgroundColor: colors.textSecondary,
      shadowColor: colors.textSecondary,
    },
    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Picture (Local Storage)</Text>
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={showImageOptions} style={styles.avatarContainer}>
              {profileImage ? (
                <Image 
                  source={{ uri: profileImage }} 
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatar}>
                  <Icon name="account-circle" size={80} color={colors.primary} />
                </View>
              )}
              <View style={styles.cameraIcon}>
                <Icon name="camera-alt" size={20} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            
            <Text style={styles.avatarHint}>
              Profile pictures are stored locally on your device
            </Text>
            
            <View style={styles.imageOptions}>
              <TouchableOpacity 
                style={[styles.imageOptionButton, uploadingImage && styles.disabledButton]}
                onPress={takePhoto}
                disabled={uploadingImage}
              >
                <Icon name="photo-camera" size={20} color={colors.primary} />
                <Text style={styles.imageOptionText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.imageOptionButton, uploadingImage && styles.disabledButton]}
                onPress={handleImagePick}
                disabled={uploadingImage}
              >
                <Icon name="photo-library" size={20} color={colors.primary} />
                <Text style={styles.imageOptionText}>Choose Photo</Text>
              </TouchableOpacity>
            </View>

            {uploadingImage && (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.uploadingText}>Saving image...</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.inputCard}>
            <View style={styles.inputContainer}>
              <Icon name="person" size={20} color={colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor={colors.textSecondary}
                value={newName}
                onChangeText={setNewName}
                autoCapitalize="words"
                maxLength={50}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Icon name="email" size={20} color={colors.textSecondary} />
              <TextInput
                style={[styles.input, styles.disabledInput]}
                placeholder="Email Address"
                placeholderTextColor={colors.textSecondary}
                value={user?.email || ''}
                editable={false}
              />
              <Icon name="lock" size={16} color={colors.textSecondary} />
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, (loading || uploadingImage) && styles.saveButtonDisabled]}
          onPress={handleUpdateProfile}
          disabled={loading || uploadingImage}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Icon name="check" size={20} color="#FFFFFF" />
              <Text style={styles.saveButtonText}> Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default EditProfileScreen;