import React, { useState, useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from './src/config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { USER_ROLES } from './src/config/roles';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

// Import all screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import PostDetailScreen from './src/screens/PostDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import SecuritySettingsScreen from './src/screens/SecuritySettingsScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import UserListScreen from './src/screens/UserListScreen';
import UserDetailScreen from './src/screens/UserDetailScreen';
import EditPostScreen from './src/screens/EditPostScreen';
import LoadingSpinner from './src/components/LoadingSpinner';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Profile Stack Navigator
function ProfileStackNavigator({ navigation }) {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="ProfileMain" 
        component={ProfileScreen}
        options={{ 
          title: 'Profile',
          headerShown: true 
        }}
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ 
          title: 'Edit Profile' 
        }}
      />
      <Stack.Screen 
        name="SecuritySettings" 
        component={SecuritySettingsScreen}
        options={{ 
          title: 'Settings' 
        }}
      />
      <Stack.Screen 
        name="ChangePassword" 
        component={ChangePasswordScreen}
        options={{ 
          title: 'Change Password' 
        }}
      />
      <Stack.Screen 
        name="UserList" 
        component={UserListScreen}
        options={{ 
          title: 'All Users' 
        }}
      />
      <Stack.Screen 
        name="UserDetail" 
        component={UserDetailScreen}
        options={{ 
          title: 'User Details' 
        }}
      />
    </Stack.Navigator>
  );
}

// Home Stack Navigator
function HomeStackNavigator() {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="HomeMain" 
        component={HomeScreen}
        options={{ 
          title: 'InFost',
          headerShown: true 
        }}
      />
      <Stack.Screen 
        name="PostDetail" 
        component={PostDetailScreen}
        options={{ 
          title: 'Announcement Details' 
        }}
      />
      <Stack.Screen 
        name="EditPost" 
        component={EditPostScreen}
        options={{ 
          title: 'Edit Announcement' 
        }}
      />
    </Stack.Navigator>
  );
}

// Admin Tab Navigator
function AdminTabNavigator() {
  const { colors, isDarkMode } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'dynamic-feed';
          } else if (route.name === 'Create') {
            iconName = 'add-comment';
          } else if (route.name === 'Profile') {
            iconName = 'account-circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarStyle: {
          backgroundColor: isDarkMode ? colors.surface : '#FFFFFF',
          borderTopColor: colors.border,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStackNavigator}
        options={{
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Create" 
        component={CreatePostScreen}
        options={{
          title: 'Create Post',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStackNavigator}
        options={{
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

// User Tab Navigator
function UserTabNavigator() {
  const { colors, isDarkMode } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'dynamic-feed';
          } else if (route.name === 'Profile') {
            iconName = 'account-circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarStyle: {
          backgroundColor: isDarkMode ? colors.surface : '#FFFFFF',
          borderTopColor: colors.border,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStackNavigator}
        options={{
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStackNavigator}
        options={{
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}

// Auth Stack Navigator
function AuthStackNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen} 
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

function MainApp() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userDisabled, setUserDisabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const { colors, isDarkMode } = useTheme();

  const navigationTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  // Function to check if user account is disabled with better error handling
  const checkUserStatus = async (user) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const isDisabled = userData.disabled || false;
        setUserDisabled(isDisabled);
        
        if (isDisabled) {
          // User is disabled, sign them out
          await signOut(auth);
          Alert.alert(
            'Account Disabled', 
            'Your account has been disabled by an administrator. Please contact support for assistance.',
            [{ text: 'OK' }]
          );
          return false;
        }
        
        // User is active, set their role
        setUserRole(userData.role || USER_ROLES.USER);
        return true;
      } else {
        // User document doesn't exist, treat as regular user
        console.log('User document not found, creating default user profile...');
        setUserRole(USER_ROLES.USER);
        setUserDisabled(false);
        return true;
      }
    } catch (error) {
      console.error('Error checking user status:', error);
      
      // Handle permission errors gracefully
      if (error.code === 'permission-denied') {
        console.log('Permission denied when checking user status. User might not have a document yet.');
        // Allow access but treat as regular user
        setUserRole(USER_ROLES.USER);
        setUserDisabled(false);
        return true;
      }
      
      // For other errors, allow access but treat as regular user
      setUserRole(USER_ROLES.USER);
      setUserDisabled(false);
      return true;
    }
  };

  // Function to fetch user role with error handling
  const fetchUserRole = async (user) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        return userDoc.data().role || USER_ROLES.USER;
      }
      return USER_ROLES.USER;
    } catch (error) {
      console.error('Error fetching user role:', error);
      return USER_ROLES.USER; // Default to USER role on error
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Check if user account is disabled
          const isActive = await checkUserStatus(user);
          if (!isActive) {
            // User is disabled, don't set user state
            setUser(null);
            setUserRole(null);
            setLoading(false);
            return;
          }
          
          // User is active, fetch their role
          const role = await fetchUserRole(user);
          setUserRole(role);
          setUser(user);
        } catch (error) {
          console.error('Error in auth state change:', error);
          // On error, allow access but set as regular user
          setUser(user);
          setUserRole(USER_ROLES.USER);
          setUserDisabled(false);
        }
      } else {
        // No user logged in
        setUser(null);
        setUserRole(null);
        setUserDisabled(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Show loading spinner while checking authentication
  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // User is logged in - show appropriate tab navigator based on role
          userRole === USER_ROLES.ADMIN ? (
            <Stack.Screen 
              name="Main" 
              component={AdminTabNavigator} 
            />
          ) : (
            <Stack.Screen 
              name="Main" 
              component={UserTabNavigator} 
            />
          )
        ) : (
          // User is not logged in - show auth stack
          <Stack.Screen 
            name="Auth" 
            component={AuthStackNavigator} 
          />
        )}
        
        {/* Global screens that can be accessed from anywhere */}
        <Stack.Screen 
          name="PostDetail" 
          component={PostDetailScreen}
          options={{
            title: 'Announcement',
            headerShown: true,
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: '#FFFFFF',
          }}
        />
        <Stack.Screen 
          name="EditPost" 
          component={EditPostScreen}
          options={{
            title: 'Edit Announcement',
            headerShown: true,
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: '#FFFFFF',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}