import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
  Alert,
  ImageBackground,
  Modal,
  Dimensions,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MapView, { Marker } from 'react-native-maps';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

const PostDetailScreen = ({ route, navigation }) => {
  const { post } = route.params;
  const { colors, isDarkMode } = useTheme();
  const [showMapModal, setShowMapModal] = useState(false);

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

  // Open in Google Maps
  const openInGoogleMaps = () => {
    if (post.location && post.location.latitude && post.location.longitude) {
      const { latitude, longitude, address } = post.location;
      const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}&query_place_id=${encodeURIComponent(address)}`;
      
      Linking.openURL(url).catch(err => {
        Alert.alert('Error', 'Failed to open Google Maps');
        console.error('Error opening maps:', err);
      });
    }
  };

  // Open map modal
  const openMapModal = () => {
    if (post.location && post.location.latitude && post.location.longitude) {
      setShowMapModal(true);
    } else {
      Alert.alert('No Location', 'This announcement does not have a location.');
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
      borderWidth: 1,
      borderColor: colors.border,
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
    // Location Section
    locationSection: {
      margin: 16,
      padding: 16,
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    locationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    locationTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginLeft: 8,
    },
    locationAddress: {
      fontSize: 14,
      color: colors.text,
      marginBottom: 16,
      lineHeight: 20,
    },
    locationActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    locationButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      borderRadius: 8,
      backgroundColor: colors.primary,
    },
    locationButtonText: {
      color: 'white',
      fontWeight: '600',
      marginLeft: 8,
    },
    secondaryButton: {
      backgroundColor: colors.error,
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
    // Map Modal Styles
    modalContent: {
      flex: 1,
      backgroundColor: colors.background,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.card,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    map: {
      width: '100%',
      height: '100%',
    },
    modalActions: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    modalButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      borderRadius: 8,
      marginHorizontal: 8,
      backgroundColor: colors.primary,
    },
    modalButtonText: {
      color: 'white',
      fontWeight: '600',
      marginLeft: 8,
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

          {/* Location Section - Visible to all users */}
          {post.location && (
            <View style={styles.locationSection}>
              <View style={styles.locationHeader}>
                <Icon name="location-on" size={24} color={colors.primary} />
                <Text style={styles.locationTitle}>Location</Text>
              </View>
              
              <Text style={styles.locationAddress}>{post.location.address}</Text>
              
              {post.location.latitude && post.location.longitude && (
                <View style={styles.locationActions}>
                  <TouchableOpacity style={styles.locationButton} onPress={openMapModal}>
                    <Icon name="map" size={20} color="white" />
                    <Text style={styles.locationButtonText}>View on Map</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.locationButton, styles.secondaryButton]} 
                    onPress={openInGoogleMaps}
                  >
                    <Icon name="open-in-new" size={20} color="white" />
                    <Text style={styles.locationButtonText}>Open in Maps</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Icon name="share" size={20} color={colors.primary} />
            <Text style={styles.shareText}>Share Announcement</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Map Modal */}
      <Modal
        visible={showMapModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowMapModal(false)}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Location: {post.title}</Text>
            <TouchableOpacity onPress={() => setShowMapModal(false)}>
              <Icon name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <MapView
            style={styles.map}
            initialRegion={{
              latitude: post.location.latitude,
              longitude: post.location.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <Marker
              coordinate={{
                latitude: post.location.latitude,
                longitude: post.location.longitude,
              }}
              title={post.title}
              description={post.location.address}
            />
          </MapView>

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.modalButton}
              onPress={() => setShowMapModal(false)}
            >
              <Icon name="close" size={20} color="white" />
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ImageBackground>
  );
};

export default PostDetailScreen;