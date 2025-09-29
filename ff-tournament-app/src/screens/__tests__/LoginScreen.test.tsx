import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import LoginScreen from '../LoginScreen';

// Mock navigation
const mockNavigate = jest.fn();
const navigation = {
  navigate: mockNavigate,
};

describe('LoginScreen', () => {
  it('renders the login form correctly', () => {
    const { getByPlaceholderText, getByText } = render(<LoginScreen navigation={navigation} />);

    expect(getByPlaceholderText('FF UID or Mobile Number')).toBeTruthy();
    expect(getByPlaceholderText('Password')).toBeTruthy();
    expect(getByText('Login')).toBeTruthy();
    expect(getByText("Don't have an account? Register")).toBeTruthy();
  });

  it('navigates to Register screen when register button is pressed', () => {
    const { getByText } = render(<LoginScreen navigation={navigation} />);

    fireEvent.press(getByText("Don't have an account? Register"));

    expect(mockNavigate).toHaveBeenCalledWith('Register');
  });
});