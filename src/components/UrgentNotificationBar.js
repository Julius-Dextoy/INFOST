// FILE: components/UrgentNotificationBar.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const UrgentNotificationBar = ({ urgentPosts, onPress }) => {
  const { colors, isDarkMode } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideAnim] = useState(new Animated.Value(0));
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // Check if urgentPosts exists and has valid posts
    if (urgentPosts && urgentPosts.length > 0 && urgentPosts[0]) {
      setShowNotification(true);
      if (urgentPosts.length > 1) {
        startSlideshow();
      }
    } else {
      setShowNotification(false);
    }

    return () => {
      slideAnim.stopAnimation();
    };
  }, [urgentPosts]);

  const startSlideshow = () => {
    if (!urgentPosts || urgentPosts.length <= 1) return;

    const interval = setInterval(() => {
      Animated.timing(slideAnim, {
        toValue: -width,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setCurrentIndex((prevIndex) => 
          (prevIndex + 1) % urgentPosts.length
        );
        slideAnim.setValue(width);
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  };

  const handlePress = () => {
    const currentPost = getCurrentPost();
    if (currentPost) {
      onPress(currentPost);
    }
  };

  const handleClose = () => {
    setShowNotification(false);
  };

  // Safe function to get current post
  const getCurrentPost = () => {
    if (!urgentPosts || urgentPosts.length === 0 || !urgentPosts[currentIndex]) {
      return null;
    }
    return urgentPosts[currentIndex];
  };

  const currentPost = getCurrentPost();

  if (!showNotification || !currentPost) {
    return null;
  }

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.error,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255,255,255,0.2)',
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    textContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 10,
    },
    icon: {
      marginRight: 8,
    },
    text: {
      color: 'white',
      fontSize: 14,
      fontWeight: '600',
      flex: 1,
    },
    title: {
      color: 'white',
      fontSize: 14,
      fontWeight: 'bold',
    },
    closeButton: {
      padding: 4,
      position: 'absolute',
      right: 8,
      top: 8,
    },
    indicatorContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 8,
    },
    indicator: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: 'rgba(255,255,255,0.5)',
      marginHorizontal: 2,
    },
    activeIndicator: {
      backgroundColor: 'white',
    },
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        <View style={styles.content}>
          <View style={styles.textContainer}>
            <Icon name="priority-high" size={20} color="white" style={styles.icon} />
            <Text style={styles.text} numberOfLines={1}>
              <Text style={styles.title}>URGENT: </Text>
              {currentPost.title || 'Urgent Announcement'}
            </Text>
          </View>
          <Icon name="chevron-right" size={20} color="white" />
        </View>
      </TouchableOpacity>
      
      {urgentPosts && urgentPosts.length > 1 && (
        <View style={styles.indicatorContainer}>
          {urgentPosts.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === currentIndex && styles.activeIndicator,
              ]}
            />
          ))}
        </View>
      )}
      
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Icon name="close" size={16} color="white" />
      </TouchableOpacity>
    </View>
  );
};

export default UrgentNotificationBar;