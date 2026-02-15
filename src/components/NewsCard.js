import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_HEIGHT = Dimensions.get('window').height * 0.62;

const NewsCard = ({ article, theme, onPress }) => {
  const [imageError, setImageError] = useState(false);

  const mediaTypes = typeof article.media_types === 'string'
    ? JSON.parse(article.media_types || '[]')
    : (article.media_types || []);

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.97}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.colors.card }]}
    >
      {/* Image Section with curved bottom */}
      <View style={styles.imageSection}>
        {article.image_url && !imageError ? (
          <Image
            source={{ uri: article.image_url }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: theme.colors.backgroundSecondary }]}>
            <Text style={styles.placeholderEmoji}>📰</Text>
          </View>
        )}

        {/* Gradient overlay on image */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
          locations={[0.3, 0.6, 1]}
          style={styles.imageOverlay}
        />

        {/* Source pill on image */}
        <View style={styles.sourcePill}>
          <View style={[styles.sourceDot, { backgroundColor: theme.colors.accent }]} />
          <Text style={styles.sourceText}>
            {article.source_name || 'News'}
          </Text>
        </View>

        {/* Category badge on image */}
        {article.category_name && (
          <View style={[styles.categoryOnImage, { backgroundColor: theme.colors.accent }]}>
            <Text style={styles.categoryOnImageText}>
              {article.category_name}
            </Text>
          </View>
        )}

        {/* Media type icons row on image */}
        {mediaTypes.length > 0 && (
          <View style={styles.mediaIconsRow}>
            {mediaTypes.map((media, index) => (
              <View key={index} style={styles.mediaIconBubble}>
                <Text style={styles.mediaIconText}>{media.icon}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Time on image */}
        <View style={styles.timeOnImage}>
          <Text style={styles.timeText}>{formatTimeAgo(article.published_at)}</Text>
        </View>
      </View>

      {/* Curved divider */}
      <View style={styles.curvedDivider}>
        <View style={[styles.curve, { backgroundColor: theme.colors.card }]} />
      </View>

      {/* Content Section */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={3}>
          {article.title}
        </Text>

        {/* Summary */}
        <Text style={[styles.summary, { color: theme.colors.textSecondary }]} numberOfLines={3}>
          {article.summary || article.original_content || 'Tap to read the full story...'}
        </Text>

        {/* Bottom row */}
        <View style={styles.bottomRow}>
          <View style={styles.bottomLeft}>
            <Text style={[styles.readTime, { color: theme.colors.textTertiary }]}>
              {article.read_time || 2} min read
            </Text>
            {/* Media labels in bottom */}
            {mediaTypes.length > 0 && (
              <View style={styles.mediaLabels}>
                {mediaTypes.slice(0, 3).map((media, i) => (
                  <View key={i} style={[styles.mediaLabelPill, { backgroundColor: theme.colors.backgroundSecondary }]}>
                    <Text style={styles.mediaLabelIcon}>{media.icon}</Text>
                    <Text style={[styles.mediaLabelText, { color: theme.colors.textTertiary }]}>
                      {media.label}
                    </Text>
                  </View>
                ))}
                {mediaTypes.length > 3 && (
                  <View style={[styles.mediaLabelPill, { backgroundColor: theme.colors.backgroundSecondary }]}>
                    <Text style={[styles.mediaLabelText, { color: theme.colors.textTertiary }]}>
                      +{mediaTypes.length - 3}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
          <View style={[styles.tapHint, { backgroundColor: theme.colors.accent + '15' }]}>
            <Text style={[styles.tapHintText, { color: theme.colors.accent }]}>
              Read →
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: CARD_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  imageSection: {
    height: '50%',
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderEmoji: {
    fontSize: 56,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  sourcePill: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  sourceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  sourceText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryOnImage: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  categoryOnImageText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mediaIconsRow: {
    position: 'absolute',
    bottom: 20,
    right: 16,
    flexDirection: 'row',
    gap: 6,
  },
  mediaIconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaIconText: {
    fontSize: 14,
  },
  timeOnImage: {
    position: 'absolute',
    bottom: 20,
    left: 16,
  },
  timeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '500',
  },
  curvedDivider: {
    height: 20,
    marginTop: -20,
    overflow: 'hidden',
    zIndex: 2,
  },
  curve: {
    height: 40,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 14,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  summary: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  bottomLeft: {
    flex: 1,
    marginRight: 10,
  },
  readTime: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 6,
  },
  mediaLabels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  mediaLabelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 3,
  },
  mediaLabelIcon: {
    fontSize: 10,
  },
  mediaLabelText: {
    fontSize: 10,
    fontWeight: '600',
  },
  tapHint: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  tapHintText: {
    fontSize: 12,
    fontWeight: '700',
  },
});

export default NewsCard;
