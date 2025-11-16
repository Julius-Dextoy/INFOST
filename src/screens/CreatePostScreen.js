import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Picker } from '@react-native-picker/picker';
import { db, auth } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { CATEGORIES } from '../config/constants';

const CreatePostScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(CATEGORIES.NEWS);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setUploading(true);

    try {
      // Get current user
      const user = auth.currentUser;
      
      if (!user) {
        Alert.alert('Error', 'You must be logged in to create posts');
        return;
      }
      
      // Create post data
      const postData = {
        title: title.trim(),
        content: content.trim(),
        category,
        isUrgent,
        isPinned,
        authorId: user.uid,
        authorName: user.displayName || user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Save to Firestore
      await addDoc(collection(db, 'posts'), postData);

      Alert.alert('Success', 'Announcement posted successfully!');
      
      // Clear form
      setTitle('');
      setContent('');
      setCategory(CATEGORIES.NEWS);
      setIsUrgent(false);
      setIsPinned(false);
      
      // Navigate back to home
      navigation.navigate('Home');
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create announcement');
    } finally {
      setUploading(false);
    }
  };

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView style={styles.container}>
        <View style={styles.form}>
          <View style={styles.sectionHeader}>
            <Icon name="create" size={24} color="#007AFF" />
            <Text style={styles.sectionTitle}>Create Announcement</Text>
          </View>

          <Text style={styles.label}>Title *</Text>
          <View style={styles.inputWrapper}>
            <Icon name="title" size={20} color="#6C757D" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter announcement title"
              maxLength={100}
              placeholderTextColor="#6C757D"
            />
          </View>

          <Text style={styles.label}>Content *</Text>
          <View style={styles.inputWrapper}>
            <Icon name="description" size={20} color="#6C757D" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              value={content}
              onChangeText={setContent}
              placeholder="Enter announcement content"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              placeholderTextColor="#6C757D"
            />
          </View>

          <Text style={styles.label}>Category</Text>
          <View style={styles.pickerWrapper}>
            <Icon name="category" size={20} color="#6C757D" style={styles.inputIcon} />
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={setCategory}
                style={styles.picker}
              >
                {Object.values(CATEGORIES).map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={styles.option}
              onPress={() => setIsUrgent(!isUrgent)}
            >
              <View style={[styles.optionCheckbox, isUrgent && styles.optionCheckboxSelected]}>
                {isUrgent && <Icon name="check" size={16} color="white" />}
              </View>
              <Icon name="priority-high" size={20} color={isUrgent ? "#FFA500" : "#6C757D"} />
              <Text style={[styles.optionText, isUrgent && styles.optionTextSelected]}>Mark as Urgent</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.option}
              onPress={() => setIsPinned(!isPinned)}
            >
              <View style={[styles.optionCheckbox, isPinned && styles.optionCheckboxSelected]}>
                {isPinned && <Icon name="check" size={16} color="white" />}
              </View>
              <Icon name="push-pin" size={20} color={isPinned ? "#FF6B6B" : "#6C757D"} />
              <Text style={[styles.optionText, isPinned && styles.optionTextSelected]}>Pin Announcement</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={uploading}
          >
            <Icon name="publish" size={20} color="white" style={styles.buttonIcon} />
            <Text style={styles.submitButtonText}>
              {uploading ? 'Publishing...' : 'Publish Announcement'}
            </Text>
          </TouchableOpacity>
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
    backgroundColor: 'rgba(248, 249, 250, 0.85)',
  },
  form: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginLeft: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#2C3E50',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  pickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  pickerContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  picker: {
    height: 50,
  },
  optionsContainer: {
    marginBottom: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionCheckboxSelected: {
    backgroundColor: '#007AFF',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#2C3E50',
    marginLeft: 8,
  },
  optionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#BDC3C7',
    shadowColor: '#BDC3C7',
  },
  buttonIcon: {
    marginRight: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CreatePostScreen;