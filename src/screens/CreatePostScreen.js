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
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { db, auth } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useTheme } from '../context/ThemeContext';

const CreatePostScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('News');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const { colors, isDarkMode } = useTheme();

  const categories = [
    { label: 'News', value: 'News', icon: 'article', color: '#4CAF50' },
    { label: 'Events', value: 'Events', icon: 'event', color: '#2196F3' },
    { label: 'Notices', value: 'Notices', icon: 'campaign', color: '#FF9800' },
    { label: 'Urgent', value: 'Urgent', icon: 'priority-high', color: '#F44336' },
  ];

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setUploading(true);

    try {
      const user = auth.currentUser;
      
      if (!user) {
        Alert.alert('Error', 'You must be logged in to create posts');
        return;
      }
      
      const postData = {
        title: title.trim(),
        content: content.trim(),
        category: category,
        isUrgent,
        isPinned,
        authorId: user.uid,
        authorName: user.displayName || user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'posts'), postData);

      Alert.alert('Success', 'Announcement posted successfully!');
      
      setTitle('');
      setContent('');
      setCategory('News');
      setIsUrgent(false);
      setIsPinned(false);
      
      navigation.navigate('Home');
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create announcement');
    } finally {
      setUploading(false);
    }
  };

  const selectCategory = (selectedCategory) => {
    setCategory(selectedCategory);
    setShowCategoryModal(false);
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryItem,
        category === item.value && styles.categoryItemSelected,
        { backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : '#fff' }
      ]}
      onPress={() => selectCategory(item.value)}
    >
      <View style={styles.categoryItemContent}>
        <Icon 
          name={item.icon} 
          size={24} 
          color={category === item.value ? '#fff' : item.color} 
        />
        <Text style={[
          styles.categoryItemText,
          category === item.value && styles.categoryItemTextSelected,
          { color: category === item.value ? '#fff' : colors.text }
        ]}>
          {item.label}
        </Text>
      </View>
      {category === item.value && (
        <Icon name="check" size={20} color="#fff" />
      )}
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    background: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? 'rgba(45, 45, 45, 0.85)' : 'rgba(248, 249, 250, 0.85)',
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
      borderBottomColor: colors.border,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      marginLeft: 8,
    },
    label: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
      color: colors.text,
    },
    required: {
      color: colors.error,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      marginBottom: 16,
      paddingHorizontal: 12,
    },
    inputIcon: {
      marginRight: 8,
      color: colors.textSecondary,
    },
    input: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.text,
    },
    textArea: {
      height: 120,
      textAlignVertical: 'top',
    },
    // Category Selector Styles
    categorySelector: {
      marginBottom: 16,
    },
    categoryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      padding: 16,
    },
    categoryButtonText: {
      flex: 1,
      fontSize: 16,
      color: colors.text,
      marginLeft: 8,
    },
    selectedCategoryDisplay: {
      marginTop: 8,
      fontSize: 14,
      color: colors.primary,
      fontWeight: '500',
      backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.05)',
      padding: 12,
      borderRadius: 8,
      textAlign: 'center',
    },
    // Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: isDarkMode ? '#2D2D2D' : '#FFFFFF',
      borderRadius: 12,
      padding: 20,
      maxHeight: '80%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    categoryItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      marginVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    categoryItemSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    categoryItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    categoryItemText: {
      fontSize: 16,
      fontWeight: '500',
      marginLeft: 12,
    },
    categoryItemTextSelected: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    optionsContainer: {
      marginBottom: 16,
      backgroundColor: colors.card,
      borderRadius: 8,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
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
      borderColor: colors.primary,
      marginRight: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    optionCheckboxSelected: {
      backgroundColor: colors.primary,
    },
    optionText: {
      flex: 1,
      fontSize: 16,
      color: colors.text,
      marginLeft: 8,
    },
    optionTextSelected: {
      color: colors.primary,
      fontWeight: '600',
    },
    submitButton: {
      flexDirection: 'row',
      backgroundColor: colors.primary,
      borderRadius: 8,
      padding: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
    },
    submitButtonDisabled: {
      backgroundColor: colors.textSecondary,
    },
    buttonIcon: {
      marginRight: 8,
    },
    submitButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '600',
    },
    characterCount: {
      textAlign: 'right',
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: -12,
      marginBottom: 16,
    },
  });

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView style={styles.container}>
        <View style={styles.form}>
          <View style={styles.sectionHeader}>
            <Icon name="create" size={24} color={colors.primary} />
            <Text style={styles.sectionTitle}>Create Announcement</Text>
          </View>

          <Text style={styles.label}>
            Title <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.inputWrapper}>
            <Icon name="title" size={20} color={colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter announcement title"
              placeholderTextColor={colors.textSecondary}
              maxLength={100}
            />
          </View>
          <Text style={styles.characterCount}>
            {title.length}/100 characters
          </Text>

          <Text style={styles.label}>
            Content <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.inputWrapper}>
            <Icon name="description" size={20} color={colors.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              value={content}
              onChangeText={setContent}
              placeholder="Enter announcement content"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
          <Text style={styles.characterCount}>
            {content.length}/1000 characters
          </Text>

          <Text style={styles.label}>Category</Text>
          <View style={styles.categorySelector}>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => setShowCategoryModal(true)}
            >
              <Icon name="category" size={20} color={colors.textSecondary} />
              <Text style={styles.categoryButtonText}>
                {category ? `Selected: ${category}` : 'Select Category'}
              </Text>
              <Icon name="arrow-drop-down" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            
            {category && (
              <Text style={styles.selectedCategoryDisplay}>
                Currently selected: {category}
              </Text>
            )}
          </View>

          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={styles.option}
              onPress={() => setIsUrgent(!isUrgent)}
            >
              <View style={[styles.optionCheckbox, isUrgent && styles.optionCheckboxSelected]}>
                {isUrgent && <Icon name="check" size={16} color="white" />}
              </View>
              <Icon name="priority-high" size={20} color={isUrgent ? "#FFA500" : colors.textSecondary} />
              <Text style={[styles.optionText, isUrgent && styles.optionTextSelected]}>
                Mark as Urgent
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.option}
              onPress={() => setIsPinned(!isPinned)}
            >
              <View style={[styles.optionCheckbox, isPinned && styles.optionCheckboxSelected]}>
                {isPinned && <Icon name="check" size={16} color="white" />}
              </View>
              <Icon name="push-pin" size={20} color={isPinned ? "#FF6B6B" : colors.textSecondary} />
              <Text style={[styles.optionText, isPinned && styles.optionTextSelected]}>
                Pin Announcement
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={uploading || !category}
          >
            <Icon name="publish" size={20} color="white" style={styles.buttonIcon} />
            <Text style={styles.submitButtonText}>
              {uploading ? 'Publishing...' : 'Publish Announcement'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Category Selection Modal */}
      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Icon name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item.value}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </ImageBackground>
  );
};

export default CreatePostScreen;