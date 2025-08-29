import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WishlistItem as WishlistItemType } from '../contexts/WishlistContext';
import { formatPrice, extractDomain } from '../utils/urlUtils';

interface WishlistItemProps {
  item: WishlistItemType;
  onRemove: () => void;
  accessibilityLabel?: string;
}

const WishlistItem: React.FC<WishlistItemProps> = ({
  item,
  onRemove,
  accessibilityLabel,
}) => {
  const handleImageError = () => {
    // Image failed to load, will show placeholder
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} week${weeks !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            style={styles.image}
            onError={handleImageError}
            accessibilityLabel={`Image of ${item.title}`}
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="image-outline" size={32} color="#adb5bd" />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        
        <View style={styles.details}>
          <Text style={styles.price}>
            {formatPrice(item.price, item.currency)}
          </Text>
          
          <Text style={styles.domain}>
            {extractDomain(item.sourceUrl)}
          </Text>
        </View>
        
        <Text style={styles.date}>
          Added {formatDate(item.createdAt)}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.removeButton}
        onPress={onRemove}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityHint="Removes this item from your wishlist"
      >
        <Ionicons name="trash-outline" size={20} color="#dc3545" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f8f9fa',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    lineHeight: 22,
    marginBottom: 8,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#28a745',
  },
  domain: {
    fontSize: 14,
    color: '#6c757d',
    fontFamily: 'monospace',
  },
  date: {
    fontSize: 12,
    color: '#adb5bd',
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default WishlistItem;
