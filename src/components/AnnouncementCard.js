import React from 'react'; 
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  Alert 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { auth, db } from '../config/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';

const AnnouncementCard = ({ post, onPress, onEdit, userRole, showActions = false }) => {
  const { colors, isDarkMode } = useTheme();

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Events': return '#FF6B6B';
      case 'News': return '#4ECDC4';
      case 'Notices': return '#45B7D1';
      case 'Urgent': return '#FFA500';
      default: return '#95A5A6';
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleDateString();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Announcement',
      'Are you sure you want to delete this announcement? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'posts', post.id));
              Alert.alert('Success', 'Announcement deleted successfully!');
            } catch (error) {
              console.error('Error deleting post:', error);
              Alert.alert('Error', 'Failed to delete announcement.');
            }
          }
        }
      ]
    );
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(post);
    }
  };

  const handleLocationPress = () => {
    if (post.location) {
      Alert.alert('Location', `Location: ${post.location.address}`);
    }
  };

  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      padding: 16,
      marginVertical: 8,
      marginHorizontal: 16,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
      borderWidth: 1,
      borderColor: colors.border,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    categoryBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    categoryText: {
      color: 'white',
      fontSize: 12,
      fontWeight: 'bold',
    },
    icons: {
      flexDirection: 'row',
      gap: 4,
    },
    title: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 8,
      color: colors.text,
    },
    content: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 12,
      lineHeight: 20,
    },
    image: {
      width: '100%',
      height: 150,
      borderRadius: 8,
      marginBottom: 12,
    },
    // Location Section
    locationContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      padding: 8,
      backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      borderRadius: 8,
      borderLeftWidth: 3,
      borderLeftColor: colors.primary,
    },
    locationText: {
      fontSize: 12,
      color: colors.primary,
      marginLeft: 6,
      flex: 1,
      fontWeight: '500',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
    },
    authorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    dateContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    author: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    date: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    // Actions
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 8,
    },
    editButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 122, 255, 0.1)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    editButtonText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600',
      marginLeft: 4,
    },
    deleteButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 59, 48, 0.1)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    deleteButtonText: {
      color: colors.error,
      fontSize: 12,
      fontWeight: '600',
      marginLeft: 4,
    },
  });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(post.category) }]}>
          <Text style={styles.categoryText}>{post.category}</Text>
        </View>
        <View style={styles.icons}>
          {post.isPinned && <Icon name="push-pin" size={16} color="#FF6B6B" />}
          {post.isUrgent && <Icon name="priority-high" size={16} color="#FFA500" />}
        </View>
      </View>
      
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.content} numberOfLines={2}>
        {post.content}
      </Text>
      
      {/* Location Indicator - Visible to all users */}
      {post.location && (
        <TouchableOpacity style={styles.locationContainer} onPress={handleLocationPress}>
          <Icon name="location-on" size={16} color={colors.primary} />
          <Text style={styles.locationText} numberOfLines={1}>
            📍 {post.location.address}
          </Text>
        </TouchableOpacity>
      )}
      
      {post.imageUrl && (
        <Image source={{ uri: post.imageUrl }} style={styles.image} />
      )}
      
      <View style={styles.footer}>
        <View style={styles.authorContainer}>
          <Icon name="person-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.author}> {post.authorName}</Text>
        </View>
        <View style={styles.dateContainer}>
          <Icon name="schedule" size={14} color={colors.textSecondary} />
          <Text style={styles.date}> {formatDate(post.createdAt)}</Text>
        </View>
      </View>

      {/* Edit/Delete Actions - Only show for admins and if showActions is true */}
      {showActions && userRole === USER_ROLES.ADMIN && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <Icon name="edit" size={16} color={colors.primary} />
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Icon name="delete" size={16} color={colors.error} />
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default AnnouncementCard;