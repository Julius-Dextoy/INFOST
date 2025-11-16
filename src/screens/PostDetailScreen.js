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

const PostDetailScreen = ({ route, navigation }) => {
  const { post } = route.params;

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
      default: return '#95A5A6';
    }
  };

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
                <Icon name="person-outline" size={14} color="#7F8C8D" />
                <Text style={styles.author}> {post.authorName}</Text>
              </View>
              <View style={styles.dateContainer}>
                <Icon name="schedule" size={14} color="#BDC3C7" />
                <Text style={styles.date}> {formatDate(post.createdAt)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.contentContainer}>
            <View style={styles.contentHeader}>
              <Icon name="description" size={20} color="#007AFF" />
              <Text style={styles.contentTitle}>Announcement Details</Text>
            </View>
            <Text style={styles.content}>{post.content}</Text>
          </View>

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Icon name="share" size={20} color="#007AFF" />
            <Text style={styles.shareText}>Share Announcement</Text>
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
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F1',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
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
    color: '#2C3E50',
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
    color: '#7F8C8D',
    fontWeight: '500',
  },
  date: {
    fontSize: 12,
    color: '#BDC3C7',
  },
  contentContainer: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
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
    borderBottomColor: '#ECF0F1',
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginLeft: 8,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: '#2C3E50',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    margin: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shareText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
});

export default PostDetailScreen;