import React, { useState, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { db, auth } from '../config/firebase';
import { doc, updateDoc, serverTimestamp, deleteDoc, getDoc } from 'firebase/firestore';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';

const categories = [
  { label: 'News', value: 'News', icon: 'article', color: '#4CAF50' },
  { label: 'Events', value: 'Events', icon: 'event', color: '#2196F3' },
  { label: 'Notices', value: 'Notices', icon: 'campaign', color: '#FF9800' },
  { label: 'Urgent', value: 'Urgent', icon: 'priority-high', color: '#F44336' },
];

const EditPostScreen = ({ route, navigation }) => {
  const { post } = route.params;
  const { colors, isDarkMode } = useTheme();
  
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [category, setCategory] = useState(post.category);
  const [isUrgent, setIsUrgent] = useState(post.isUrgent || false);
  const [isPinned, setIsPinned] = useState(post.isPinned || false);
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState(null); // Start as null instead of USER
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  useEffect(() => {
    const checkUserRole = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || USER_ROLES.USER);
          } else {
            setUserRole(USER_ROLES.USER); // Default to USER if no doc found
          }
        } catch (error) {
          console.error('Error fetching user role:', error);
          setUserRole(USER_ROLES.USER); // Default to USER on error
        }
      } else {
        setUserRole(USER_ROLES.USER); // Default to USER if no user
      }
    };

    checkUserRole();
  }, []);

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

  const handleUpdate = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (userRole !== USER_ROLES.ADMIN) {
      Alert.alert('Access Denied', 'Only administrators can edit posts.');
      return;
    }

    setLoading(true);

    try {
      const postRef = doc(db, 'posts', post.id);
      
      await updateDoc(postRef, {
        title: title.trim(),
        content: content.trim(),
        category,
        isUrgent,
        isPinned,
        updatedAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Announcement updated successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Error updating post:', error);
      Alert.alert('Error', 'Failed to update announcement.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (userRole !== USER_ROLES.ADMIN) {
      Alert.alert('Access Denied', 'Only administrators can delete posts.');
      return;
    }

    Alert.alert(
      'Delete Announcement',
      'Are you sure you want to delete this announcement?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await deleteDoc(doc(db, 'posts', post.id));
              Alert.alert('Success', 'Announcement deleted successfully!');
              navigation.navigate('Home');
            } catch (error) {
              console.error('Error deleting post:', error);
              Alert.alert('Error', 'Failed to delete announcement.');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  // Create styles using the current theme
  const styles = createStyles(colors, isDarkMode);

  // Show loading while checking user role
  if (userRole === null) {
    return (
      <ImageBackground 
        source={require('../../assets/Infost.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Checking permissions...</Text>
        </View>
      </ImageBackground>
    );
  }

  // Show access denied if not admin
  if (userRole !== USER_ROLES.ADMIN) {
    return (
      <ImageBackground 
        source={require('../../assets/Infost.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.accessDeniedContainer}>
          <View style={styles.accessDenied}>
            <Icon name="block" size={64} color={colors.error} />
            <Text style={styles.accessDeniedTitle}>Access Denied</Text>
            <Text style={styles.accessDeniedText}>
              Only administrators can edit announcements.
            </Text>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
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
      <ScrollView style={styles.container}>
        <View style={styles.form}>
          <View style={styles.sectionHeader}>
            <Icon name="edit" size={24} color={colors.primary} />
            <Text style={styles.sectionTitle}>Edit Announcement</Text>
          </View>

          <Text style={styles.label}>Title *</Text>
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

          <Text style={styles.label}>Content *</Text>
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
              <Text style={styles.optionText}>Mark as Urgent</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.option}
              onPress={() => setIsPinned(!isPinned)}
            >
              <View style={[styles.optionCheckbox, isPinned && styles.optionCheckboxSelected]}>
                {isPinned && <Icon name="check" size={16} color="white" />}
              </View>
              <Icon name="push-pin" size={20} color={isPinned ? "#FF6B6B" : colors.textSecondary} />
              <Text style={styles.optionText}>Pin Announcement</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.updateButton, loading && styles.updateButtonDisabled]}
              onPress={handleUpdate}
              disabled={loading}
            >
              <Icon name="save" size={20} color="white" style={styles.buttonIcon} />
              <Text style={styles.updateButtonText}>
                {loading ? 'Updating...' : 'Update Announcement'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.deleteButton, loading && styles.deleteButtonDisabled]}
              onPress={handleDelete}
              disabled={loading}
            >
              <Icon name="delete" size={20} color={colors.error} style={styles.buttonIcon} />
              <Text style={styles.deleteButtonText}>
                {loading ? 'Deleting...' : 'Delete Announcement'}
              </Text>
            </TouchableOpacity>
          </View>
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

// Move styles outside the component
const createStyles = (colors, isDarkMode) => StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: isDarkMode ? 'rgba(45, 45, 45, 0.85)' : 'rgba(248, 249, 250, 0.85)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDarkMode ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 249, 250, 0.85)',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text,
  },
  accessDeniedContainer: {
    flex: 1,
    backgroundColor: isDarkMode ? 'rgba(18, 18, 18, 0.95)' : 'rgba(248, 249, 250, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDenied: {
    backgroundColor: colors.card,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.error,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
  actionButtons: {
    marginTop: 8,
  },
  updateButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  updateButtonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  deleteButton: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? 'rgba(255, 59, 48, 0.1)' : 'rgba(255, 59, 48, 0.1)',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.error,
  },
  deleteButtonDisabled: {
    opacity: 0.5,
  },
  buttonIcon: {
    marginRight: 8,
  },
  updateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButtonText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EditPostScreen;