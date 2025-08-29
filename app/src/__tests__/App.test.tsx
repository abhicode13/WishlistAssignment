import React from 'react';
import { render } from '@testing-library/react-native';
import App from '../../App';

// Mock the navigation components
jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@react-navigation/stack', () => ({
  createStackNavigator: () => ({
    Navigator: ({ children }: { children: React.ReactNode }) => children,
    Screen: ({ children }: { children: React.ReactNode }) => children,
  }),
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }: { children: React.ReactNode }) => children,
    Screen: ({ children }: { children: React.ReactNode }) => children,
  }),
}));

// Mock the context
jest.mock('../contexts/WishlistContext', () => ({
  WishlistProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock the screens
jest.mock('../screens/WishlistScreen', () => 'WishlistScreen');
jest.mock('../screens/AddItemScreen', () => 'AddItemScreen');
jest.mock('../screens/SettingsScreen', () => 'SettingsScreen');

describe('App', () => {
  it('renders without crashing', () => {
    const { getByText } = render(<App />);
    // Basic test to ensure the app renders
    expect(getByText).toBeDefined();
  });
});
