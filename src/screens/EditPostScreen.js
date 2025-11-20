import React, { useState, useEffect, useRef } from 'react';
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
  Dimensions,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { db, auth } from '../config/firebase';
import { doc, updateDoc, serverTimestamp, deleteDoc, getDoc } from 'firebase/firestore';
import { USER_ROLES } from '../config/roles';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

// Default Trinidad, Bohol coordinates
const DEFAULT_REGION = {
  latitude: 10.0790,
  longitude: 124.3430,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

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
  const [userRole, setUserRole] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  
  // Location states
  const [location, setLocation] = useState(post.location || {
    address: '',
    latitude: null,
    longitude: null,
  });
  const [showMapModal, setShowMapModal] = useState(false);
  const [mapRegion, setMapRegion] = useState(DEFAULT_REGION);
  const [selectedCoordinate, setSelectedCoordinate] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    const checkUserRole = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || USER_ROLES.USER);
          } else {
            setUserRole(USER_ROLES.USER);
          }
        } catch (error) {
          console.error('Error fetching user role:', error);
          setUserRole(USER_ROLES.USER);
        }
      } else {
        setUserRole(USER_ROLES.USER);
      }
    };

    checkUserRole();
  }, []);

  // Initialize map with existing location
  useEffect(() => {
    if (location.latitude && location.longitude) {
      setMapRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      setSelectedCoordinate({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    }
  }, [location]);

  const selectCategory = (selectedCategory) => {
    setCategory(selectedCategory);
    setShowCategoryModal(false);
  };

  // Request location permissions
  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setHasLocationPermission(true);
        return true;
      } else {
        setHasLocationPermission(false);
        Alert.alert(
          'Location Permission Required',
          'This app needs location access to get your current location and convert coordinates to addresses.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Location.getForegroundPermissionsAsync() }
          ]
        );
        return false;
      }
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };

  // Open map modal directly
  const openMapModal = async () => {
    const granted = await requestLocationPermission();
    if (granted) {
      // If there's existing location, center map on it
      if (location.latitude && location.longitude) {
        setMapRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setSelectedCoordinate({
          latitude: location.latitude,
          longitude: location.longitude,
        });
      }
      setShowMapModal(true);
    }
  };

  // Get current location
  const getCurrentLocation = async () => {
    if (!hasLocationPermission) {
      const granted = await requestLocationPermission();
      if (!granted) return;
    }

    setIsGettingLocation(true);
    try {
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;
      
      // Update map region
      const newRegion = {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      
      setMapRegion(newRegion);
      setSelectedCoordinate({ latitude, longitude });

      // Get address from coordinates
      await reverseGeocode({ latitude, longitude });

      // Animate to location
      if (mapRef.current) {
        mapRef.current.animateToRegion(newRegion, 1000);
      }

    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get current location. Please try again.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  // Handle map press to set location
  const handleMapPress = (event) => {
    const { coordinate } = event.nativeEvent;
    setSelectedCoordinate(coordinate);
    reverseGeocode(coordinate);
  };

  // Reverse geocode coordinates to get address
  const reverseGeocode = async (coordinate) => {
    if (!hasLocationPermission) {
      // If no permission, just set a generic address
      setLocation({
        ...location,
        address: `Location (${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)})`,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      });
      return;
    }

    setIsGeocoding(true);
    try {
      const address = await Location.reverseGeocodeAsync(coordinate);
      if (address.length > 0) {
        const addr = address[0];
        let formattedAddress = '';
        
        // Build address string
        if (addr.street || addr.name) {
          formattedAddress += `${addr.street || addr.name}`;
        }
        if (addr.city) {
          formattedAddress += formattedAddress ? `, ${addr.city}` : addr.city;
        }
        if (addr.region) {
          formattedAddress += formattedAddress ? `, ${addr.region}` : addr.region;
        }
        if (addr.country) {
          formattedAddress += formattedAddress ? `, ${addr.country}` : addr.country;
        }
        
        setLocation({
          ...location,
          address: formattedAddress || 'Selected Location',
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
        });
      } else {
        setLocation({
          ...location,
          address: `Location (${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)})`,
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
        });
      }
    } catch (error) {
      console.error('Reverse geocode error:', error);
      // Fallback to coordinates if geocoding fails
      setLocation({
        ...location,
        address: `Location (${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)})`,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      });
    } finally {
      setIsGeocoding(false);
    }
  };

  // Handle location selection confirmation
  const handleConfirmLocation = () => {
    if (!selectedCoordinate) {
      Alert.alert('No Location Selected', 'Please tap on the map to select a location.');
      return;
    }
    setShowMapModal(false);
    Alert.alert('Success', 'Location updated successfully!');
  };

  // Clear selected location
  const clearLocation = () => {
    setLocation({
      address: '',
      latitude: null,
      longitude: null,
    });
    setSelectedCoordinate(null);
    Alert.alert('Success', 'Location cleared successfully!');
  };

  // Reset map to default region
  const resetMapToDefault = () => {
    setMapRegion(DEFAULT_REGION);
    if (mapRef.current) {
      mapRef.current.animateToRegion(DEFAULT_REGION, 1000);
    }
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
      
      const updateData = {
        title: title.trim(),
        content: content.trim(),
        category,
        isUrgent,
        isPinned,
        updatedAt: serverTimestamp(),
      };

      // Only add location if it has coordinates
      if (location.latitude && location.longitude) {
        updateData.location = {
          address: location.address,
          latitude: location.latitude,
          longitude: location.longitude,
          timestamp: new Date(),
        };
      } else {
        // Remove location if no coordinates
        updateData.location = null;
      }

      await updateDoc(postRef, updateData);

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

          {/* Location Section */}
          <Text style={styles.label}>Location (Optional)</Text>
          <View style={styles.locationSelector}>
            <TouchableOpacity
              style={styles.locationButton}
              onPress={openMapModal}
            >
              <Icon name="location-on" size={20} color={colors.textSecondary} />
              <Text style={styles.locationButtonText}>
                {location.address ? '📍 Edit Location' : '🗺️ Add Location'}
              </Text>
              <Icon name="arrow-drop-down" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            
            {location.address && (
              <View style={styles.selectedLocationDisplay}>
                <View style={styles.locationInfo}>
                  <Icon name="location-on" size={16} color={colors.primary} />
                  <Text style={styles.locationAddress}>{location.address}</Text>
                </View>
                <Text style={styles.locationCoordinates}>
                  Coordinates: {location.latitude?.toFixed(6)}, {location.longitude?.toFixed(6)}
                </Text>
                <TouchableOpacity 
                  style={styles.clearLocationButton}
                  onPress={clearLocation}
                >
                  <Icon name="clear" size={14} color={colors.error} />
                  <Text style={styles.clearLocationText}>Clear Location</Text>
                </TouchableOpacity>
              </View>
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

      {/* Map Selection Modal - Opens directly when clicking location button */}
      <Modal
        visible={showMapModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowMapModal(false)}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Pinpoint Location on Map</Text>
            <TouchableOpacity onPress={() => setShowMapModal(false)}>
              <Icon name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              style={styles.map}
              region={mapRegion}
              onPress={handleMapPress}
              showsUserLocation={true}
              showsMyLocationButton={false}
              showsCompass={true}
              showsScale={true}
            >
              {selectedCoordinate && (
                <Marker
                  coordinate={selectedCoordinate}
                  title="Selected Location"
                  description={location.address}
                  pinColor={colors.primary}
                />
              )}
            </MapView>

            {/* Instructions */}
            <View style={styles.mapInstructions}>
              <Text style={styles.instructionsText}>
                📍 Tap anywhere on the map to set the location
              </Text>
            </View>

            {/* Permission Warning */}
            {!hasLocationPermission && (
              <View style={styles.permissionWarning}>
                <Text style={styles.permissionWarningText}>
                  ⚠️ Location permissions needed for current location and address lookup
                </Text>
              </View>
            )}

            {/* Location Info Panel */}
            {selectedCoordinate && (
              <View style={styles.locationInfoPanel}>
                <Text style={styles.locationInfoText}>
                  <Icon name="location-on" size={14} color={colors.primary} /> {location.address}
                </Text>
                <Text style={styles.locationCoordinatesText}>
                  {selectedCoordinate.latitude.toFixed(6)}, {selectedCoordinate.longitude.toFixed(6)}
                </Text>
              </View>
            )}

            {/* Current Location Button */}
            <TouchableOpacity
              style={styles.locationButtonContainer}
              onPress={getCurrentLocation}
              disabled={isGettingLocation}
            >
              {isGettingLocation ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Icon name="my-location" size={24} color="white" />
              )}
            </TouchableOpacity>

            {/* Reset Map Button */}
            <TouchableOpacity
              style={styles.resetButtonContainer}
              onPress={resetMapToDefault}
            >
              <Icon name="explore" size={24} color={colors.text} />
            </TouchableOpacity>

            {/* Loading Overlay for Geocoding */}
            {isGeocoding && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ color: 'white', marginTop: 10 }}>Getting address...</Text>
              </View>
            )}
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={() => setShowMapModal(false)}
            >
              <Icon name="close" size={20} color={colors.text} />
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.primaryButton]}
              onPress={handleConfirmLocation}
              disabled={!selectedCoordinate}
            >
              <Icon name="check" size={20} color="white" />
              <Text style={styles.actionButtonText}>Select Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ImageBackground>
  );
};

// Updated styles with map components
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
  // Location Styles
  locationSelector: {
    marginBottom: 16,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 16,
  },
  locationButtonText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginLeft: 8,
  },
  selectedLocationDisplay: {
    marginTop: 8,
    padding: 12,
    backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  locationAddress: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  locationCoordinates: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 24,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  clearLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.error + '20',
    borderRadius: 6,
    marginTop: 8,
  },
  clearLocationText: {
    fontSize: 12,
    color: colors.error,
    fontWeight: '500',
    marginLeft: 4,
  },
  // Map Styles
  mapContainer: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapInstructions: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  locationButtonContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    backgroundColor: colors.primary,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  resetButtonContainer: {
    position: 'absolute',
    bottom: 160,
    right: 20,
    backgroundColor: colors.surface,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationInfoPanel: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  locationInfoText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  locationCoordinatesText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  permissionWarning: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFEAA7',
  },
  permissionWarningText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
  },
  // Modal Styles
  modalContent: {
    flex: 1,
    backgroundColor: isDarkMode ? '#2D2D2D' : '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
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