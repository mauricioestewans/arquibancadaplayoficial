import React, { useState, useRef } from 'react';
import { View, Image, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity } from 'react-native';
import { colors, theme } from '../constants/colors';
import type { Banner } from '../types';

interface BannerCarouselProps {
  banners: Banner[];
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - theme.spacing.md * 2;
const BANNER_HEIGHT = 180;

const BannerCarousel = ({ banners }: BannerCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewRef = useRef((viewableItems: any) => {
    if (viewableItems?.viewableItems?.length > 0) {
      setCurrentIndex(viewableItems?.viewableItems?.[0]?.index ?? 0);
    }
  });

  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 });

  const renderBanner = ({ item }: { item: Banner }) => (
    <TouchableOpacity style={styles.bannerContainer} activeOpacity={0.9}>
      <Image source={{ uri: item?.image_url }} style={styles.bannerImage} />
      {item?.title && (
        <View style={styles.bannerOverlay}>
          <Text style={styles.bannerTitle} numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={banners}
        renderItem={renderBanner}
        keyExtractor={(item) => item?.id ?? ''}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToAlignment="center"
        snapToInterval={BANNER_WIDTH + theme.spacing.md}
        decelerationRate="fast"
        contentContainerStyle={styles.flatListContent}
        onViewableItemsChanged={onViewRef.current}
        viewabilityConfig={viewConfigRef.current}
      />
      <View style={styles.pagination}>
        {banners?.map?.((_, index) => (
          <View key={index} style={[styles.dot, currentIndex === index && styles.activeDot]} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.md,
  },
  flatListContent: {
    paddingHorizontal: theme.spacing.md,
  },
  bannerContainer: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    marginRight: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.medium,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.card,
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: theme.spacing.md,
  },
  bannerTitle: {
    ...theme.typography.h4,
    fontSize: 18,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.text.muted,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 24,
    backgroundColor: colors.accent.primary,
  },
});

export default BannerCarousel;
