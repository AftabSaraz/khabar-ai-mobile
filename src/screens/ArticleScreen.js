import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
  Linking,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

const ArticleScreen = ({ route, navigation, theme }) => {
  const { article } = route.params;
  const [imageError, setImageError] = useState(false);
  const slideAnim = useRef(new Animated.Value(30)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const mediaTypes = typeof article.media_types === 'string'
    ? JSON.parse(article.media_types || '[]')
    : (article.media_types || []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: false,
      }),
    ]).start();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleReadOriginal = () => {
    if (article.source_url) {
      Linking.openURL(article.source_url);
    }
  };

  const renderPhotoCollage = () => {
    if (!article.image_url || imageError) return null;

    return (
      <View style={styles.collageSection}>
        <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Photos</Text>
        <View style={styles.collageGrid}>
          <View style={styles.collageLarge}>
            <Image
              source={{ uri: article.image_url }}
              style={styles.collageImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.4)']}
              style={styles.collageOverlay}
            />
            <View style={styles.collageLabel}>
              <Text style={styles.collageLabelText}>{article.source_name}</Text>
            </View>
          </View>
          <View style={styles.collageSmallColumn}>
            <View style={[styles.collageSmall, { overflow: 'hidden' }]}>
              <Image
                source={{ uri: article.image_url }}
                style={[styles.collageImage, { transform: [{ scale: 1.3 }] }]}
                resizeMode="cover"
              />
              <View style={[styles.collageColorOverlay, { backgroundColor: theme.colors.accent + '30' }]} />
            </View>
            <TouchableOpacity
              style={[styles.collageSmall, { backgroundColor: theme.colors.backgroundSecondary }]}
              onPress={handleReadOriginal}
            >
              <Text style={[styles.collageMoreText, { color: theme.colors.textSecondary }]}>View at</Text>
              <Text style={[styles.collageMoreSource, { color: theme.colors.accent }]} numberOfLines={1}>
                {article.source_name}
              </Text>
              <Text style={[styles.collageMoreArrow, { color: theme.colors.accent }]}>→</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderMediaCards = () => {
    const nonPhotoMedia = mediaTypes.filter(m => m.type !== 'image');
    if (nonPhotoMedia.length === 0) return null;

    return (
      <View style={styles.mediaCardsSection}>
        <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>In this story</Text>
        <View style={styles.mediaCardsRow}>
          {nonPhotoMedia.map((media, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.mediaCard, { backgroundColor: theme.colors.backgroundSecondary }]}
              onPress={() => { if (article.source_url) Linking.openURL(article.source_url); }}
            >
              <View style={[styles.mediaCardIcon, { backgroundColor: theme.colors.accent + '18' }]}>
                <Text style={styles.mediaCardIconText}>{media.icon}</Text>
              </View>
              <Text style={[styles.mediaCardLabel, { color: theme.colors.text }]}>{media.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const innerContent = (
    <>
      {/* Hero Image */}
      <View style={styles.heroSection}>
        {article.image_url && !imageError ? (
          <Image
            source={{ uri: article.image_url }}
            style={styles.heroImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={[styles.heroPlaceholder, { backgroundColor: theme.colors.backgroundSecondary }]}>
            <Text style={styles.heroPlaceholderIcon}>📰</Text>
          </View>
        )}

        <LinearGradient
          colors={['rgba(0,0,0,0.5)', 'transparent', 'rgba(0,0,0,0.7)']}
          locations={[0, 0.35, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.headerOverlay}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={handleReadOriginal}>
            <Text style={styles.headerBtnText}>↗</Text>
          </TouchableOpacity>
        </View>

        {mediaTypes.length > 0 && (
          <View style={styles.mediaTypesOnHero}>
            {mediaTypes.map((media, i) => (
              <View key={i} style={styles.mediaTypePill}>
                <Text style={styles.mediaTypePillIcon}>{media.icon}</Text>
                <Text style={styles.mediaTypePillLabel}>{media.label}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.sourceOnHero}>
          {article.category_name && (
            <View style={[styles.heroCategoryBadge, { backgroundColor: theme.colors.accent }]}>
              <Text style={styles.heroCategoryText}>{article.category_name}</Text>
            </View>
          )}
          <Text style={styles.heroSource}>{article.source_name}</Text>
        </View>
      </View>

      {/* Content */}
      <Animated.View
        style={[
          styles.contentArea,
          {
            backgroundColor: theme.colors.background,
            transform: [{ translateY: slideAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        <Text style={[styles.title, { color: theme.colors.text }]}>{article.title}</Text>

        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: theme.colors.textTertiary }]}>
            {formatDate(article.published_at)}
          </Text>
          <View style={[styles.metaDot, { backgroundColor: theme.colors.textTertiary }]} />
          <Text style={[styles.metaText, { color: theme.colors.textTertiary }]}>
            {article.read_time || 2} min read
          </Text>
          {article.author && (
            <>
              <View style={[styles.metaDot, { backgroundColor: theme.colors.textTertiary }]} />
              <Text style={[styles.metaText, { color: theme.colors.textTertiary }]} numberOfLines={1}>
                {article.author}
              </Text>
            </>
          )}
        </View>

        {article.summary && (
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.accent + '10' }]}>
            <View style={styles.summaryHeader}>
              <View style={[styles.aiDot, { backgroundColor: theme.colors.accent }]} />
              <Text style={[styles.summaryLabel, { color: theme.colors.accent }]}>AI Summary</Text>
            </View>
            <Text style={[styles.summaryText, { color: theme.colors.text }]}>{article.summary}</Text>
          </View>
        )}

        {renderPhotoCollage()}
        {renderMediaCards()}

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <Text style={[styles.contentText, { color: theme.colors.textSecondary }]}>
          {article.original_content || article.summary || 'Full article content is available at the original source.'}
        </Text>

        <TouchableOpacity
          style={[styles.readOriginalButton, { backgroundColor: theme.colors.accent }]}
          onPress={handleReadOriginal}
        >
          <Text style={styles.readOriginalText}>Read Original Article</Text>
          <Text style={styles.readOriginalArrow}>→</Text>
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </Animated.View>
    </>
  );

  return (
    <View style={[styles.outerContainer, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.scrollOuter}>
        <ScrollView
          style={styles.scrollInner}
          contentContainerStyle={styles.scrollContentContainer}
          showsVerticalScrollIndicator={true}
        >
          {innerContent}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    position: 'relative',
  },
  scrollOuter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  scrollInner: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 40,
  },
  heroSection: {
    width: '100%',
    height: 360,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroPlaceholderIcon: { fontSize: 64 },
  headerOverlay: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 16 : 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  backIcon: { color: '#FFF', fontSize: 22, fontWeight: '600' },
  headerBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerBtnText: { color: '#FFF', fontSize: 20 },
  mediaTypesOnHero: {
    position: 'absolute', bottom: 36, right: 16,
    flexDirection: 'row', gap: 6,
  },
  mediaTypePill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 14, gap: 4,
  },
  mediaTypePillIcon: { fontSize: 12 },
  mediaTypePillLabel: { color: '#FFF', fontSize: 10, fontWeight: '600' },
  sourceOnHero: {
    position: 'absolute', bottom: 36, left: 24,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  heroCategoryBadge: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
  },
  heroCategoryText: {
    color: '#FFF', fontSize: 11, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  heroSource: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  contentArea: {
    marginTop: -24,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 28,
  },
  title: {
    fontSize: 24, fontWeight: '800', lineHeight: 32,
    letterSpacing: -0.5, marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row', alignItems: 'center',
    flexWrap: 'wrap', marginBottom: 20,
  },
  metaText: { fontSize: 13, fontWeight: '500' },
  metaDot: { width: 3, height: 3, borderRadius: 2, marginHorizontal: 8 },
  summaryCard: { padding: 18, borderRadius: 16, marginBottom: 24 },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  aiDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  summaryLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  summaryText: { fontSize: 15, lineHeight: 24 },
  collageSection: { marginBottom: 24 },
  sectionLabel: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  collageGrid: {
    flexDirection: 'row', height: 220,
    borderRadius: 16, overflow: 'hidden', gap: 3,
  },
  collageLarge: { flex: 2, position: 'relative', overflow: 'hidden' },
  collageImage: { width: '100%', height: '100%' },
  collageOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
  },
  collageLabel: {
    position: 'absolute', bottom: 10, left: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  collageLabelText: { color: '#FFF', fontSize: 10, fontWeight: '600' },
  collageSmallColumn: { flex: 1, gap: 3 },
  collageSmall: { flex: 1, overflow: 'hidden', position: 'relative' },
  collageColorOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
  },
  collageMoreText: { position: 'absolute', top: 12, left: 12, fontSize: 11, fontWeight: '500' },
  collageMoreSource: {
    position: 'absolute', top: 28, left: 12, right: 12,
    fontSize: 13, fontWeight: '700',
  },
  collageMoreArrow: {
    position: 'absolute', bottom: 12, right: 12,
    fontSize: 20, fontWeight: '700',
  },
  mediaCardsSection: { marginBottom: 24 },
  mediaCardsRow: { flexDirection: 'row', gap: 10 },
  mediaCard: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 14 },
  mediaCardIcon: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  mediaCardIconText: { fontSize: 20 },
  mediaCardLabel: { fontSize: 13, fontWeight: '600' },
  divider: { height: 1, marginBottom: 20 },
  contentText: { fontSize: 16, lineHeight: 28, marginBottom: 28 },
  readOriginalButton: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 16, borderRadius: 16, marginBottom: 16,
  },
  readOriginalText: { color: '#FFF', fontSize: 16, fontWeight: '700', marginRight: 8 },
  readOriginalArrow: { color: '#FFF', fontSize: 20, fontWeight: '600' },
});

export default ArticleScreen;
