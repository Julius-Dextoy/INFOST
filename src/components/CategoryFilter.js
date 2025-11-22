// components/CategoryFilter.js
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { CATEGORIES } from '../config/constants';
import { useTheme } from '../context/ThemeContext';

const CategoryFilter = ({ selectedCategory, onCategoryChange, categoryCounts = {} }) => {
  const { colors, isDarkMode } = useTheme();

  const categories = [
    { 
      label: CATEGORIES.ALL, 
      value: CATEGORIES.ALL, 
      icon: 'all-inclusive'
    },
    { 
      label: 'News', 
      value: 'News', 
      icon: 'article'
    },
    { 
      label: 'Events', 
      value: 'Events', 
      icon: 'event'
    },
    { 
      label: 'Notices', 
      value: 'Notices', 
      icon: 'campaign'
    },
    { 
      label: 'Urgent', 
      value: 'Urgent', 
      icon: 'priority-high'
    },
  ];

  const styles = StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      marginBottom: 16,
    },
    scrollContainer: {
      paddingVertical: 8,
    },
    categoryButton: {
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      marginRight: 8,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      minWidth: 80,
    },
    categoryButtonSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    categoryContent: {
      alignItems: 'center',
    },
    categoryText: {
      fontSize: 12,
      fontWeight: '600',
      marginTop: 4,
      color: colors.text,
    },
    categoryTextSelected: {
      color: 'white',
    },
    categoryCount: {
      fontSize: 10,
      color: colors.textSecondary,
      marginTop: 2,
    },
    categoryCountSelected: {
      color: 'white',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.value}
            style={[
              styles.categoryButton,
              selectedCategory === category.value && styles.categoryButtonSelected
            ]}
            onPress={() => onCategoryChange(category.value)}
          >
            <View style={styles.categoryContent}>
              <Icon 
                name={category.icon} 
                size={20} 
                color={selectedCategory === category.value ? 'white' : colors.primary} 
              />
              <Text style={[
                styles.categoryText,
                selectedCategory === category.value && styles.categoryTextSelected
              ]}>
                {category.label}
              </Text>
              <Text style={[
                styles.categoryCount,
                selectedCategory === category.value && styles.categoryCountSelected
              ]}>
                {categoryCounts[category.value] || 0}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default CategoryFilter;