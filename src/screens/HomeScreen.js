import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import NewsCard from '../components/NewsCard';
import ApiService from '../services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

const HomeScreen = ({ theme, navigation }) => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const position = useRef(new Animated.ValueXY()).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        position.setValue({ x: gestureState.dx, y: gestureState.dy * 0.3 });
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const swipeRight = () => {
    Animated.timing(position, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => onSwipeComplete('right'));
  };

  const swipeLeft = () => {
    Animated.timing(position, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => onSwipeComplete('left'));
  };

  const onSwipeComplete = (direction) => {
    const article = articles[currentIndex];
    if (direction === 'right' && article) {
      handleBookmark(article.id);
    }
    position.setValue({ x: 0, y: 0 });
    setCurrentIndex((prev) => prev + 1);
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 5,
      useNativeDriver: false,
    }).start();
  };

  const loadCategories = async () => {
    try {
      const response = await ApiService.getCategories();
      if (response.success) {
        const allCategory = { id: 0, name: 'For You', slug: 'all', icon: '✦' };
        setCategories([allCategory, ...response.categories]);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadArticles = async (category = 'all', showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const response = await ApiService.getArticles(category, 20, 0);
      if (response.success) {
        setArticles(response.articles);
        setCurrentIndex(0);
        position.setValue({ x: 0, y: 0 });
      }
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    loadArticles(category);
  };

  const handleBookmark = async (articleId) => {
    try {
      await ApiService.addBookmark(articleId);
    } catch (error) {
      console.error('Failed to bookmark:', error);
    }
  };

  const handleRefresh = async () => {
    try {
      await ApiService.refreshNews(selectedCategory === 'all' ? null : selectedCategory);
      await loadArticles(selectedCategory, false);
    } catch (error) {
      console.error('Failed to refresh:', error);
    }
  };

  useEffect(() => {
    loadCategories();
    loadArticles();
  }, []);

  const getCardStyle = () => {
    const rotate = position.x.interpolate({
      inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      outputRange: ['-8deg', '0deg', '8deg'],
    });

    return {
      transform: [
        { translateX: position.x },
        { translateY: position.y },
        { rotate },
      ],
    };
  };

  const renderSwipeIndicators = () => {
    const bookmarkOpacity = position.x.interpolate({
      inputRange: [0, SWIPE_THRESHOLD],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });

    const skipOpacity = position.x.interpolate({
      inputRange: [-SWIPE_THRESHOLD, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <>
        <Animated.View style={[styles.swipeIndicator, styles.bookmarkIndicator, { opacity: bookmarkOpacity }]}>
          <Text style={styles.swipeIndicatorText}>SAVE</Text>
        </Animated.View>
        <Animated.View style={[styles.swipeIndicator, styles.skipIndicator, { opacity: skipOpacity }]}>
          <Text style={[styles.swipeIndicatorText, { color: '#FF5252' }]}>SKIP</Text>
        </Animated.View>
      </>
    );
  };

  const renderCards = () => {
    if (currentIndex >= articles.length) {
      return (
        <View style={styles.endContainer}>
          <Text style={[styles.endIcon, { color: theme.colors.textTertiary }]}>✦</Text>
          <Text style={[styles.endText, { color: theme.colors.text }]}>All caught up!</Text>
          <Text style={[styles.endSubtext, { color: theme.colors.textTertiary }]}>
            Pull down or tap refresh to get more news
          </Text>
          <TouchableOpacity
            style={[styles.refreshButton, { backgroundColor: theme.colors.accent }]}
            onPress={handleRefresh}
          >
            <Text style={styles.refreshButtonText}>Refresh News</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return articles
      .map((article, index) => {
        if (index < currentIndex) return null;
        if (index > currentIndex + 2) return null;

        const isTopCard = index === currentIndex;
        const nextScale = position.x.interpolate({
          inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
          outputRange: [1, 0.95, 1],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={article.id}
            style={[
              styles.cardWrapper,
              isTopCard ? getCardStyle() : { transform: [{ scale: nextScale }] },
              { zIndex: articles.length - index },
            ]}
            {...(isTopCard ? panResponder.panHandlers : {})}
          >
            {isTopCard && renderSwipeIndicators()}
            <NewsCard
              article={article}
              theme={theme}
              onPress={() => navigation.navigate('Article', { article })}
            />
          </Animated.View>
        );
      })
      .reverse();
  };

  const renderCategoryPill = ({ item }) => {
    const isSelected = selectedCategory === item.slug;
    return (
      <TouchableOpacity
        style={[
          styles.categoryPill,
          {
            backgroundColor: isSelected ? theme.colors.accent : 'transparent',
            borderColor: isSelected ? theme.colors.accent : theme.colors.border,
          },
        ]}
        onPress={() => handleCategoryChange(item.slug)}
      >
        <Text
          style={[
            styles.categoryText,
            {
              color: isSelected ? '#FFFFFF' : theme.colors.textSecondary,
            },
          ]}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar
        barStyle={theme.name === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.logo, { color: theme.colors.text }]}>KhabarAI</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={[styles.cardCount, { color: theme.colors.textTertiary }]}>
            {currentIndex < articles.length
              ? `${currentIndex + 1}/${articles.length}`
              : ''}
          </Text>
        </View>
      </View>

      {/* Categories */}
      <FlatList
        horizontal
        data={categories}
        renderItem={renderCategoryPill}
        keyExtractor={(item) => item.slug}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
        style={styles.categories}
      />

      {/* Card Stack */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading stories...
          </Text>
        </View>
      ) : (
        <View style={styles.cardStack}>
          {renderCards()}
          {/* Swipe hints */}
          {currentIndex < articles.length && (
            <View style={styles.swipeHints}>
              <Text style={[styles.hintText, { color: theme.colors.textTertiary }]}>
                ← skip
              </Text>
              <Text style={[styles.hintText, { color: theme.colors.textTertiary }]}>
                save →
              </Text>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  categories: {
    maxHeight: 44,
  },
  categoriesContainer: {
    paddingHorizontal: 24,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardStack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  cardWrapper: {
    position: 'absolute',
    width: SCREEN_WIDTH - 32,
  },
  swipeIndicator: {
    position: 'absolute',
    top: 40,
    zIndex: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
  },
  bookmarkIndicator: {
    right: 20,
    borderColor: '#00E676',
  },
  skipIndicator: {
    left: 20,
    borderColor: '#FF5252',
  },
  swipeIndicatorText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#00E676',
    letterSpacing: 1,
  },
  swipeHints: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 48,
  },
  hintText: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
  },
  endContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  endIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  endText: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  endSubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  refreshButton: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 24,
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default HomeScreen;
