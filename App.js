import React, { useState, useEffect } from 'react';
import { Easing } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { getTheme } from './src/config/theme';
import HomeScreen from './src/screens/HomeScreen';
import ArticleScreen from './src/screens/ArticleScreen';
import BookmarksScreen from './src/screens/BookmarksScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigator
const TabNavigator = ({ theme, isDarkMode, toggleTheme }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 20,
          paddingTop: 10,
        },
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        options={{
          tabBarIcon: ({ color, size }) => (
            <span style={{ fontSize: size, color }}>🏠</span>
          ),
        }}
      >
        {(props) => <HomeScreen {...props} theme={theme} />}
      </Tab.Screen>

      <Tab.Screen
        name="Explore"
        options={{
          tabBarIcon: ({ color, size }) => (
            <span style={{ fontSize: size, color }}>🔍</span>
          ),
        }}
      >
        {(props) => <HomeScreen {...props} theme={theme} />}
      </Tab.Screen>

      <Tab.Screen
        name="Bookmarks"
        options={{
          tabBarIcon: ({ color, size }) => (
            <span style={{ fontSize: size, color }}>🔖</span>
          ),
        }}
      >
        {(props) => <BookmarksScreen {...props} theme={theme} />}
      </Tab.Screen>

      <Tab.Screen
        name="Settings"
        options={{
          tabBarIcon: ({ color, size }) => (
            <span style={{ fontSize: size, color }}>⚙️</span>
          ),
        }}
      >
        {(props) => <SettingsScreen {...props} theme={theme} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

// Main App Component
export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const theme = getTheme(isDarkMode);

  // Load theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme !== null) {
        setIsDarkMode(savedTheme === 'dark');
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    try {
      await AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  return (
    <NavigationContainer
      theme={{
        dark: isDarkMode,
        colors: {
          primary: theme.colors.accent,
          background: theme.colors.background,
          card: theme.colors.card,
          text: theme.colors.text,
          border: theme.colors.border,
          notification: theme.colors.accent,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="Main">
          {(props) => <TabNavigator {...props} theme={theme} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />}
        </Stack.Screen>
        <Stack.Screen
          name="Article"
          options={{
            cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
            gestureDirection: 'vertical',
            gestureEnabled: true,
            cardStyle: { backgroundColor: theme.colors.background },
          }}
        >
          {(props) => <ArticleScreen {...props} theme={theme} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
