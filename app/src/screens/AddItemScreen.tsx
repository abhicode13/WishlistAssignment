import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWishlist } from '../contexts/WishlistContext';
import { fetchPreview, PreviewData, ApiError } from '../services/apiService';
import { isValidUrl } from '../utils/urlUtils';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const AddItemScreen: React.FC = () => {
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addItem, isDuplicate } = useWishlist();

  // Handle deep link URL if provided
  useEffect(() => {
    // This would be set by the navigation context when deep linking
    // For now, we'll just handle the state
  }, []);

  const handleFetchPreview = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!isValidUrl(url.trim())) {
      setError('Please enter a valid URL');
      return;
    }

    if (isDuplicate(url.trim())) {
      setError('This item is already in your wishlist');
      return;
    }

    setLoading(true);
    setError(null);
    setPreview(null);

    try {
      const previewData = await fetchPreview(url.trim());
      setPreview(previewData);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to fetch preview. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!preview) return;

    try {
      await addItem({
        title: preview.title,
        image: preview.image,
        price: preview.price,
        currency: preview.currency,
        siteName: preview.siteName,
        sourceUrl: preview.sourceUrl,
      });

      Alert.alert(
        'Success!',
        'Item added to your wishlist',
        [
          {
            text: 'OK',
            onPress: () => {
              setUrl('');
              setPreview(null);
              setError(null);
            },
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to add item to wishlist');
    }
  };

  const renderPreviewSkeleton = () => (
    <SkeletonPlaceholder>
      <View style={styles.previewContainer}>
        <View style={styles.previewImage} />
        <View style={styles.previewContent}>
          <View style={styles.previewTitle} />
          <View style={styles.previewPrice} />
          <View style={styles.previewDomain} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );

  const renderPreview = () => {
    if (!preview) return null;

    return (
      <View style={styles.previewContainer}>
        <View style={styles.previewImageContainer}>
          {preview.image ? (
            <Text style={styles.previewImageText}>📷</Text>
          ) : (
            <Text style={styles.previewImageText}>🖼️</Text>
          )}
        </View>
        
        <View style={styles.previewContent}>
          <Text style={styles.previewTitle} numberOfLines={2}>
            {preview.title}
          </Text>
          
          <View style={styles.previewDetails}>
            <Text style={styles.previewPrice}>
              {preview.price || 'N/A'}
            </Text>
            <Text style={styles.previewDomain}>
              {preview.siteName}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Add to Wishlist</Text>
          <Text style={styles.headerSubtitle}>
            Paste a URL to preview and add items to your wishlist
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.urlInput}
            placeholder="https://example.com/product"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            onSubmitEditing={handleFetchPreview}
            accessibilityLabel="URL input field"
            accessibilityHint="Enter the URL of the item you want to add to your wishlist"
          />
          
          <TouchableOpacity
            style={[
              styles.fetchButton,
              (!url.trim() || loading) && styles.fetchButtonDisabled,
            ]}
            onPress={handleFetchPreview}
            disabled={!url.trim() || loading}
            accessibilityLabel="Fetch preview button"
            accessibilityHint="Fetches a preview of the URL to add to your wishlist"
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="search" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={20} color="#dc3545" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {loading && renderPreviewSkeleton()}
        {!loading && renderPreview()}

        {preview && !loading && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddToWishlist}
            accessibilityLabel="Add to wishlist button"
            accessibilityHint="Adds the previewed item to your wishlist"
          >
            <Ionicons name="heart" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add to Wishlist</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6c757d',
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  urlInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    marginRight: 12,
  },
  fetchButton: {
    width: 50,
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fetchButtonDisabled: {
    backgroundColor: '#adb5bd',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8d7da',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#721c24',
    marginLeft: 8,
    fontSize: 14,
  },
  previewContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  previewImageText: {
    fontSize: 32,
  },
  previewContent: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
    lineHeight: 24,
  },
  previewDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#28a745',
  },
  previewDomain: {
    fontSize: 14,
    color: '#6c757d',
    fontFamily: 'monospace',
  },
  addButton: {
    backgroundColor: '#28a745',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#e9ecef',
    marginBottom: 16,
  },
  previewTitle: {
    height: 24,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    marginBottom: 12,
  },
  previewPrice: {
    height: 16,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    width: '40%',
    marginBottom: 8,
  },
  previewDomain: {
    height: 14,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    width: '60%',
  },
});

export default AddItemScreen;
