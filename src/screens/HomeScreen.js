import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ImageBackground,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { auth, db } from '../config/firebase';
import { collection, query, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { CATEGORIES } from '../config/constants';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';
import AnnouncementCard from '../components/AnnouncementCard';
import CategoryFilter from '../components/CategoryFilter';
import LoadingSpinner from '../components/LoadingSpinner';

const HomeScreen = ({ navigation }) => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(USER_ROLES.USER);
  const { colors, isDarkMode } = useTheme();

  // Function to open Google Maps with Trinidad, Bohol
  const openGoogleMaps = () => {
    const latitude = 10.0790;
    const longitude = 124.3430;
    const label = 'Trinidad, Bohol, Philippines';
    
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}&query_place_id=${encodeURIComponent(label)}`;
    
    Linking.openURL(url).catch(err => {
      Alert.alert('Error', 'Failed to open Google Maps');
      console.error('Error opening maps:', err);
    });
  };

  // Fetch user role
  useEffect(() => {
    const fetchUserRole = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || USER_ROLES.USER);
          }
        } catch (error) {
          console.error('Error fetching user role:', error);
        }
      }
    };

    fetchUserRole();
  }, []);

  // Set navigation options
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          onPress={() => navigation.navigate('Profile')}
          style={{ marginRight: 15 }}
        >
          <Icon name="account-circle" size={24} color="white" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // Fetch posts from Firestore
  useEffect(() => {
    const postsQuery = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(postsQuery, 
      (snapshot) => {
        const postsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setPosts(postsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching posts:', error);
        Alert.alert('Error', 'Failed to load posts');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filter posts based on category and search query
  useEffect(() => {
    let filtered = posts;

    if (selectedCategory !== CATEGORIES.ALL) {
      filtered = filtered.filter(post => post.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (post.location && post.location.address.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredPosts(filtered);
  }, [posts, selectedCategory, searchQuery]);

  // Calculate category counts
  const getCategoryCounts = () => {
    const counts = {
      [CATEGORIES.ALL]: posts.length,
      'News': posts.filter(post => post.category === 'News').length,
      'Events': posts.filter(post => post.category === 'Events').length,
      'Notices': posts.filter(post => post.category === 'Notices').length,
      'Urgent': posts.filter(post => post.category === 'Urgent').length,
    };
    return counts;
  };

  const categoryCounts = getCategoryCounts();

  const handlePostPress = (post) => {
    navigation.navigate('PostDetail', { post });
  };

  // Handle post edit
  const handleEditPost = (post) => {
    if (userRole === USER_ROLES.ADMIN) {
      navigation.navigate('EditPost', { post });
    } else {
      Alert.alert('Access Denied', 'Only administrators can edit announcements.');
    }
  };

  // Navigate to Create tab only if admin
  const handleCreatePost = () => {
    if (userRole === USER_ROLES.ADMIN) {
      navigation.navigate('Create');
    } else {
      Alert.alert('Access Denied', 'Only administrators can create announcements.');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const styles = StyleSheet.create({
    background: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    container: {
      flex: 1,
      backgroundColor: isDarkMode 
        ? 'rgba(45, 45, 45, 0.7)'
        : 'rgba(248, 249, 250, 0.7)',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      margin: 16,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    searchIcon: {
      marginRight: 8,
      color: colors.textSecondary,
    },
    searchInput: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.text,
    },
    listContent: {
      flexGrow: 1,
      paddingBottom: 80,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 100,
      backgroundColor: colors.card,
      margin: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      marginTop: 16,
      fontWeight: '500',
    },
    fab: {
      position: 'absolute',
      right: 24,
      bottom: 24,
      backgroundColor: colors.primary,
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    mapFab: {
      backgroundColor: colors.error,
      bottom: 90,
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginBottom: 8,
    },
    statItem: {
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 8,
      borderRadius: 8,
      flex: 1,
      marginHorizontal: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statNumber: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.primary,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
  });

  // Calculate stats
  const totalPosts = posts.length;
  const postsWithLocation = posts.filter(post => post.location).length;
  const currentFilteredCount = filteredPosts.length;

  return (
    <ImageBackground 
      source={require('../../assets/Infost.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.container}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search announcements..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="cancel" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Stats Row */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalPosts}</Text>
            <Text style={styles.statLabel}>Total Posts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{postsWithLocation}</Text>
            <Text style={styles.statLabel}>With Location</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{currentFilteredCount}</Text>
            <Text style={styles.statLabel}>Showing</Text>
          </View>
        </View>

        {/* Category Filter with proper counts */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categoryCounts={categoryCounts}
        />

        {/* Posts List */}
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AnnouncementCard 
              post={item} 
              onPress={() => handlePostPress(item)}
              onEdit={handleEditPost}
              userRole={userRole}
              showActions={true}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="article" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyText}>
                {posts.length === 0 ? 'No announcements yet' : 'No announcements match your search'}
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Create Post FAB - Only show for admin users */}
        {userRole === USER_ROLES.ADMIN && (
          <TouchableOpacity
            style={styles.fab}
            onPress={handleCreatePost}
          >
            <Icon name="add-comment" size={24} color="white" />
          </TouchableOpacity>
        )}

        {/* Map FAB - Shows for all users */}
        <TouchableOpacity
          style={[styles.fab, styles.mapFab]}
          onPress={openGoogleMaps}
        >
          <Icon name="map" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

export default HomeScreen;