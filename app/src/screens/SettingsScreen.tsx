import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWishlist } from '../contexts/WishlistContext';

const SettingsScreen: React.FC = () => {
  const { state, loadItems } = useWishlist();

  const handleClearWishlist = () => {
    Alert.alert(
      'Clear Wishlist',
      'Are you sure you want to clear all items from your wishlist? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            // This would need to be implemented in the context
            Alert.alert('Not implemented', 'Clear all functionality not yet implemented');
          },
        },
      ]
    );
  };

  const handleRefreshData = async () => {
    try {
      await loadItems();
      Alert.alert('Success', 'Wishlist data refreshed');
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh data');
    }
  };

  const handleOpenPrivacyPolicy = () => {
    // This would open a privacy policy URL
    Alert.alert('Privacy Policy', 'Privacy policy not yet implemented');
  };

  const handleOpenTermsOfService = () => {
    // This would open terms of service URL
    Alert.alert('Terms of Service', 'Terms of service not yet implemented');
  };

  const handleContactSupport = () => {
    // This would open support contact
    Alert.alert('Contact Support', 'Support contact not yet implemented');
  };

  const renderSettingItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    showChevron = true
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={title}
      accessibilityRole="button"
    >
      <View style={styles.settingItemLeft}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon} size={24} color="#007AFF" />
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {showChevron && onPress && (
        <Ionicons name="chevron-forward" size={20} color="#c7c7cc" />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Wishlist</Text>
        {renderSettingItem(
          'refresh',
          'Refresh Data',
          'Reload wishlist from storage',
          handleRefreshData,
          false
        )}
        {renderSettingItem(
          'trash',
          'Clear All Items',
          `${state.items.length} items in wishlist`,
          handleClearWishlist,
          false
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App</Text>
        {renderSettingItem(
          'information-circle',
          'About',
          'Version 1.0.0',
          undefined,
          false
        )}
        {renderSettingItem(
          'shield-checkmark',
          'Privacy Policy',
          undefined,
          handleOpenPrivacyPolicy
        )}
        {renderSettingItem(
          'document-text',
          'Terms of Service',
          undefined,
          handleOpenTermsOfService
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        {renderSettingItem(
          'help-circle',
          'Help & Support',
          undefined,
          handleContactSupport
        )}
        {renderSettingItem(
          'bug',
          'Report a Bug',
          undefined,
          handleContactSupport
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Unified Wishlist v1.0.0
        </Text>
        <Text style={styles.footerSubtext}>
          Built with React Native & Expo
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
    marginHorizontal: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
    marginLeft: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6c757d',
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    marginTop: 24,
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 14,
    color: '#adb5bd',
  },
});

export default SettingsScreen;
