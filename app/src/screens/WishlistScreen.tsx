import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { FlashList } from 'react-native-flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useWishlist, WishlistItem } from '../contexts/WishlistContext';
import WishlistItemComponent from '../components/WishlistItem';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { formatPrice } from '../utils/urlUtils';

const WishlistScreen: React.FC = () => {
  const { state, removeItem, loadItems } = useWishlist();

  const handleRemoveItem = (item: WishlistItem) => {
    Alert.alert(
      'Remove Item',
      `Are you sure you want to remove "${item.title}" from your wishlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeItem(item.id),
        },
      ]
    );
  };

  const renderSkeletonItem = () => (
    <SkeletonPlaceholder>
      <View style={styles.skeletonContainer}>
        <View style={styles.skeletonImage} />
        <View style={styles.skeletonContent}>
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonPrice} />
          <View style={styles.skeletonDomain} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );

  const renderItem = ({ item }: { item: WishlistItem }) => (
    <WishlistItemComponent
      item={item}
      onRemove={() => handleRemoveItem(item)}
      accessibilityLabel={`Remove ${item.title} from wishlist`}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="heart-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>Your wishlist is empty</Text>
      <Text style={styles.emptyStateSubtitle}>
        Add items to your wishlist to see them here
      </Text>
    </View>
  );

  if (state.loading && state.items.length === 0) {
    return (
      <View style={styles.container}>
        <FlashList
          data={Array(6).fill(null)}
          renderItem={renderSkeletonItem}
          estimatedItemSize={120}
          keyExtractor={(_, index) => `skeleton-${index}`}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlashList
        data={state.items}
        renderItem={renderItem}
        estimatedItemSize={120}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={state.loading} onRefresh={loadItems} />
        }
        ListEmptyComponent={renderEmptyState}
        ListHeaderComponent={
          state.items.length > 0 ? (
            <View style={styles.header}>
              <Text style={styles.headerTitle}>
                {state.items.length} item{state.items.length !== 1 ? 's' : ''} in your wishlist
              </Text>
            </View>
          ) : null
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContent: {
    paddingBottom: 20,
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 100,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6c757d',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#adb5bd',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22,
  },
  skeletonContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  skeletonImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#e9ecef',
  },
  skeletonContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  skeletonTitle: {
    height: 20,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonPrice: {
    height: 16,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    width: '60%',
    marginBottom: 8,
  },
  skeletonDomain: {
    height: 14,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    width: '40%',
  },
});

export default WishlistScreen;
