import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeUrl } from '../utils/urlUtils';

export interface WishlistItem {
  id: string;
  title: string;
  image: string;
  price: string | null;
  currency: string | null;
  siteName: string;
  sourceUrl: string;
  normalizedUrl: string;
  createdAt: string;
}

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
  error: string | null;
}

type WishlistAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_ITEMS'; payload: WishlistItem[] }
  | { type: 'ADD_ITEM'; payload: WishlistItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_ITEM'; payload: WishlistItem };

const initialState: WishlistState = {
  items: [],
  loading: false,
  error: null,
};

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_ITEMS':
      return { ...state, items: action.payload };
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] };
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(item => item.id !== action.payload) };
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    default:
      return state;
  }
}

interface WishlistContextType {
  state: WishlistState;
  addItem: (item: Omit<WishlistItem, 'id' | 'createdAt' | 'normalizedUrl'>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateItem: (item: WishlistItem) => Promise<void>;
  loadItems: () => Promise<void>;
  isDuplicate: (url: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);

  // Load items from storage on mount
  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const storedItems = await AsyncStorage.getItem('wishlist_items');
      if (storedItems) {
        const items = JSON.parse(storedItems);
        
        // Handle schema migration from v1 to v2
        const migratedItems = items.map((item: any) => {
          if (!item.normalizedUrl) {
            return {
              ...item,
              normalizedUrl: normalizeUrl(item.sourceUrl)
            };
          }
          return item;
        });
        
        dispatch({ type: 'SET_ITEMS', payload: migratedItems });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load wishlist items' });
      console.error('Error loading wishlist items:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const saveItems = async (items: WishlistItem[]) => {
    try {
      await AsyncStorage.setItem('wishlist_items', JSON.stringify(items));
    } catch (error) {
      console.error('Error saving wishlist items:', error);
      throw new Error('Failed to save wishlist items');
    }
  };

  const addItem = async (itemData: Omit<WishlistItem, 'id' | 'createdAt' | 'normalizedUrl'>) => {
    try {
      const normalizedUrl = normalizeUrl(itemData.sourceUrl);
      
      // Check for duplicates
      if (isDuplicate(itemData.sourceUrl)) {
        throw new Error('Item already exists in wishlist');
      }

      const newItem: WishlistItem = {
        ...itemData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        normalizedUrl,
      };

      const updatedItems = [...state.items, newItem];
      await saveItems(updatedItems);
      dispatch({ type: 'ADD_ITEM', payload: newItem });
    } catch (error) {
      console.error('Error adding item:', error);
      throw error;
    }
  };

  const removeItem = async (id: string) => {
    try {
      const updatedItems = state.items.filter(item => item.id !== id);
      await saveItems(updatedItems);
      dispatch({ type: 'REMOVE_ITEM', payload: id });
    } catch (error) {
      console.error('Error removing item:', error);
      throw error;
    }
  };

  const updateItem = async (item: WishlistItem) => {
    try {
      const updatedItems = state.items.map(existingItem =>
        existingItem.id === item.id ? item : existingItem
      );
      await saveItems(updatedItems);
      dispatch({ type: 'UPDATE_ITEM', payload: item });
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  };

  const isDuplicate = (url: string): boolean => {
    const normalizedUrl = normalizeUrl(url);
    return state.items.some(item => item.normalizedUrl === normalizedUrl);
  };

  const value: WishlistContextType = {
    state,
    addItem,
    removeItem,
    updateItem,
    loadItems,
    isDuplicate,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
