import React, { useState, useRef } from 'react';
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
  Dimensions,
  Platform, // Make sure Platform is imported
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { db, auth } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

// Default Trinidad, Bohol coordinates
const DEFAULT_REGION = {
  latitude: 10.0790,
  longitude: 124.3430,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

const CreatePostScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('News');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [mapRegion, setMapRegion] = useState(DEFAULT_REGION);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationAddress, setLocationAddress] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const mapRef = useRef(null);
  const { colors, isDarkMode } = useTheme();

  const categories = [
    { label: 'News', value: 'News', icon: 'article', color: '#4CAF50' },
    { label: 'Events', value: 'Events', icon: 'event', color: '#2196F3' },
    { label: 'Notices', value: 'Notices', icon: 'campaign', color: '#FF9800' },
    { label: 'Urgent', value: 'Urgent', icon: 'priority-high', color: '#F44336' },
  ];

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
          'This app needs location access to get your current location and convert coordinates to addresses. Please enable location permissions in your device settings.',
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
      setSelectedLocation({ latitude, longitude });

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
    setSelectedLocation(coordinate);
    reverseGeocode(coordinate);
  };

  // Reverse geocode coordinates to get address
  const reverseGeocode = async (coordinate) => {
    if (!hasLocationPermission) {
      // If no permission, just set a generic address
      setLocationAddress(`Location (${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)})`);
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
        
        setLocationAddress(formattedAddress || 'Selected Location');
      } else {
        setLocationAddress(`Location (${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)})`);
      }
    } catch (error) {
      console.error('Reverse geocode error:', error);
      // Fallback to coordinates if geocoding fails
      setLocationAddress(`Location (${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)})`);
    } finally {
      setIsGeocoding(false);
    }
  };

  // Handle location selection confirmation
  const handleConfirmLocation = () => {
    if (!selectedLocation) {
      Alert.alert('No Location Selected', 'Please tap on the map to select a location.');
      return;
    }
    setShowLocationModal(false);
  };

  // Clear selected location
  const handleClearLocation = () => {
    setSelectedLocation(null);
    setLocationAddress('');
  };

  // Reset map to default region
  const resetMapToDefault = () => {
    setMapRegion(DEFAULT_REGION);
    if (mapRef.current) {
      mapRef.current.animateToRegion(DEFAULT_REGION, 1000);
    }
  };

  // Open location modal and request permissions
  const openLocationModal = async () => {
    // Request permission when opening the modal
    await requestLocationPermission();
    setShowLocationModal(true);
  };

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
        // Include location data if available
        ...(selectedLocation && {
          location: {
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude,
            address: locationAddress,
            timestamp: new Date(),
          }
        })
      };

      await addDoc(collection(db, 'posts'), postData);

      Alert.alert('Success', 'Announcement posted successfully!');
      
      // Reset form
      setTitle('');
      setContent('');
      setCategory('News');
      setIsUrgent(false);
      setIsPinned(false);
      setSelectedLocation(null);
      setLocationAddress('');
      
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
    // Location Selector Styles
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
      fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', // Fixed Platform usage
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
    // Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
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
      fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', // Fixed Platform usage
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
    // Category Modal Styles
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

          {/* Title Input */}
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

          {/* Content Input */}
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

          {/* Category Selector */}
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

          {/* Location Selector */}
          <Text style={styles.label}>Location</Text>
          <View style={styles.locationSelector}>
            <TouchableOpacity
              style={styles.locationButton}
              onPress={openLocationModal} // Use the new function that requests permissions
            >
              <Icon name="place" size={20} color={colors.textSecondary} />
              <Text style={styles.locationButtonText}>
                {selectedLocation ? '📍 Location Selected' : '🗺️ Pinpoint Location on Map'}
              </Text>
              <Icon name="arrow-drop-down" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            
            {selectedLocation && (
              <View style={styles.selectedLocationDisplay}>
                <View style={styles.locationInfo}>
                  <Icon name="location-on" size={16} color={colors.primary} />
                  <Text style={styles.locationAddress}>{locationAddress}</Text>
                </View>
                <Text style={styles.locationCoordinates}>
                  Coordinates: {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </Text>
                <TouchableOpacity 
                  style={styles.clearLocationButton}
                  onPress={handleClearLocation}
                >
                  <Icon name="clear" size={14} color={colors.error} />
                  <Text style={styles.clearLocationText}>Clear Location</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Options Container */}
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

          {/* Submit Button */}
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
          <View style={[styles.modalContent, { maxHeight: '60%', margin: 20, borderRadius: 12 }]}>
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

      {/* Location Selection Modal with Map */}
      <Modal
        visible={showLocationModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Pinpoint Location on Map</Text>
            <TouchableOpacity onPress={() => setShowLocationModal(false)}>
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
              {selectedLocation && (
                <Marker
                  coordinate={selectedLocation}
                  title="Selected Location"
                  description={locationAddress}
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
            {selectedLocation && (
              <View style={styles.locationInfoPanel}>
                <Text style={styles.locationInfoText}>
                  <Icon name="location-on" size={14} color={colors.primary} /> {locationAddress}
                </Text>
                <Text style={styles.locationCoordinatesText}>
                  {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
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
              onPress={() => setShowLocationModal(false)}
            >
              <Icon name="close" size={20} color={colors.text} />
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.primaryButton]}
              onPress={handleConfirmLocation}
              disabled={!selectedLocation}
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

export default CreatePostScreen;