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
  Image,
  ActivityIndicator,
} from 'react-native';
import { updateProfile } from 'firebase/auth';
import { auth, db, storage } from '../config/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import * as ImagePicker from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';

const EditProfileScreen = ({ navigation }) => {
  const user = auth.currentUser;
  const [newName, setNewName] = useState(user?.displayName || '');
  const [profileImage, setProfileImage] = useState(user?.photoURL || null);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImagePick = () => {
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxWidth: 1000,
      maxHeight: 1000,
      quality: 0.8,
    };

    ImagePicker.launchImageLibrary(options, async (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('ImagePicker Error: ', response.error);
        Alert.alert('Error', 'Failed to pick image: ' + response.error);
      } else if (response.assets && response.assets[0]) {
        const source = response.assets[0];
        await uploadProfileImage(source);
      }
    });
  };

  const takePhoto = () => {
    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxWidth: 1000,
      maxHeight: 1000,
      quality: 0.8,
      cameraType: 'front',
      saveToPhotos: true,
    };

    ImagePicker.launchCamera(options, async (response) => {
      if (response.didCancel) {
        console.log('User cancelled camera');
      } else if (response.error) {
        console.log('Camera Error: ', response.error);
        Alert.alert('Error', 'Failed to take photo: ' + response.error);
      } else if (response.assets && response.assets[0]) {
        const source = response.assets[0];
        await uploadProfileImage(source);
      }
    });
  };

  const uploadProfileImage = async (imageAsset) => {
    if (!imageAsset.uri) {
      Alert.alert('Error', 'No image URI found');
      return;
    }

    setUploadingImage(true);
    try {
      // Convert image to blob
      const response = await fetch(imageAsset.uri);
      const blob = await response.blob();

      // Create storage reference with unique filename
      const timestamp = Date.now();
      const storageRef = ref(storage, `profile-pictures/${user.uid}_${timestamp}`);

      // Upload image
      const snapshot = await uploadBytes(storageRef, blob);
      console.log('Image uploaded successfully:', snapshot);

      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      console.log('Download URL:', downloadURL);

      // Update profile with new photo URL
      await updateProfile(user, {
        photoURL: downloadURL
      });

      // Update in Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        photoURL: downloadURL,
        updatedAt: new Date(),
      });

      setProfileImage(downloadURL);
      Alert.alert('Success', 'Profile picture updated successfully!');
    } catch (error) {
      console.error('Image upload error:', error);
      Alert.alert('Upload Failed', 'Failed to update profile picture: ' + error.message);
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
              await updateProfile(user, {
                photoURL: null
              });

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
      
      if (profileImage !== user?.photoURL) {
        updateData.photoURL = profileImage;
      }

      if (Object.keys(updateData).length > 0) {
        await updateProfile(user, updateData);

        // Update in Firestore
        const firestoreUpdate = {
          name: newName.trim(),
          updatedAt: new Date(),
        };
        
        if (profileImage !== user?.photoURL) {
          firestoreUpdate.photoURL = profileImage;
        }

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

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#1D1D1F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        {/* Profile Picture Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Picture</Text>
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={showImageOptions} style={styles.avatarContainer}>
              {profileImage ? (
                <Image 
                  source={{ uri: profileImage }} 
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatar}>
                  <Icon name="account-circle" size={80} color="#007AFF" />
                </View>
              )}
              <View style={styles.cameraIcon}>
                <Icon name="camera-alt" size={20} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            
            <Text style={styles.avatarHint}>
              Tap the camera icon to change your profile picture
            </Text>
            
            <View style={styles.imageOptions}>
              <TouchableOpacity 
                style={[styles.imageOptionButton, uploadingImage && styles.disabledButton]}
                onPress={takePhoto}
                disabled={uploadingImage}
              >
                <Icon name="photo-camera" size={20} color="#007AFF" />
                <Text style={styles.imageOptionText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.imageOptionButton, uploadingImage && styles.disabledButton]}
                onPress={handleImagePick}
                disabled={uploadingImage}
              >
                <Icon name="photo-library" size={20} color="#007AFF" />
                <Text style={styles.imageOptionText}>Choose Photo</Text>
              </TouchableOpacity>
            </View>

            {uploadingImage && (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="small" color="#007AFF" />
                <Text style={styles.uploadingText}>Uploading image...</Text>
              </View>
            )}
          </View>
        </View>

        {/* Personal Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.inputCard}>
            <View style={styles.inputContainer}>
              <Icon name="person" size={20} color="#6C757D" />
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={newName}
                onChangeText={setNewName}
                autoCapitalize="words"
                maxLength={50}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Icon name="email" size={20} color="#6C757D" />
              <TextInput
                style={[styles.input, styles.disabledInput]}
                placeholder="Email Address"
                value={user?.email || ''}
                editable={false}
              />
              <Icon name="lock" size={16} color="#BDC3C7" />
            </View>
          </View>
        </View>

        {/* Save Button */}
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
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5E7',
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#E5E5E7',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#007AFF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarHint: {
    fontSize: 14,
    color: '#6C757D',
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
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  disabledButton: {
    opacity: 0.5,
  },
  imageOptionText: {
    color: '#007AFF',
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
    backgroundColor: '#FBFBFD',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
    paddingVertical: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1D1D1F',
    marginLeft: 12,
    paddingVertical: 4,
  },
  disabledInput: {
    color: '#6C757D',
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
  saveButtonDisabled: {
    backgroundColor: '#BDC3C7',
    shadowColor: '#BDC3C7',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EditProfileScreen;