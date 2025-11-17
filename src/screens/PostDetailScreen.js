import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
  Alert,
  ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../context/ThemeContext';

const PostDetailScreen = ({ route, navigation }) => {
  const { post } = route.params;
  const { colors, isDarkMode } = useTheme();

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleString();
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${post.title}\n\n${post.content}\n\nShared from InFost App`,
        title: post.title,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share announcement');
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Events': return '#FF6B6B';
      case 'News': return '#4ECDC4';
      case 'Notices': return '#45B7D1';
      case 'Urgent': return '#FFA500';
      default: return colors.primary;
    }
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
    overlay: {
      flex: 1,
      backgroundColor: isDarkMode ? 'rgba(45, 45, 45, 0.85)' : 'rgba(255, 255, 255, 0.85)',
    },
    header: {
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.card,
    },
    categoryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    categoryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    categoryText: {
      color: 'white',
      fontSize: 14,
      fontWeight: 'bold',
    },
    icons: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    urgentIcon: {
      marginLeft: 8,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 12,
      lineHeight: 32,
    },
    metaInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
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
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    date: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    contentContainer: {
      padding: 16,
      backgroundColor: colors.card,
      margin: 16,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    contentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    contentTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginLeft: 8,
    },
    content: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.text,
    },
    shareButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      margin: 16,
      backgroundColor: colors.card,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    shareText: {
      marginLeft: 8,
      fontSize: 16,
      color: colors.primary,
      fontWeight: '500',
    },
  });

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView style={styles.container}>
        <View style={styles.overlay}>
          <View style={styles.header}>
            <View style={styles.categoryRow}>
              <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(post.category) }]}>
                <Icon name="label" size={14} color="white" />
                <Text style={styles.categoryText}> {post.category}</Text>
              </View>
              <View style={styles.icons}>
                {post.isPinned && <Icon name="push-pin" size={20} color="#FF6B6B" />}
                {post.isUrgent && <Icon name="priority-high" size={20} color="#FFA500" style={styles.urgentIcon} />}
              </View>
            </View>
            
            <Text style={styles.title}>{post.title}</Text>
            
            <View style={styles.metaInfo}>
              <View style={styles.authorContainer}>
                <Icon name="person-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.author}> {post.authorName}</Text>
              </View>
              <View style={styles.dateContainer}>
                <Icon name="schedule" size={14} color={colors.textSecondary} />
                <Text style={styles.date}> {formatDate(post.createdAt)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.contentContainer}>
            <View style={styles.contentHeader}>
              <Icon name="description" size={20} color={colors.primary} />
              <Text style={styles.contentTitle}>Announcement Details</Text>
            </View>
            <Text style={styles.content}>{post.content}</Text>
          </View>

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Icon name="share" size={20} color={colors.primary} />
            <Text style={styles.shareText}>Share Announcement</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

export default PostDetailScreen;