import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';
import { useAuth } from '../contexts/AuthContext';

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Profile'>;

const ProfileScreen = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { user, logout } = useAuth();

  if (!user) {
    // This should ideally not happen if navigation is set up correctly,
    // but it's a good safeguard.
    return (
      <View style={styles.container}>
        <Text>No user data found. Please log in again.</Text>
        <Button title="Logout" onPress={logout} color="red" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      <View style={styles.profileCard}>
        <Text style={styles.label}>FF UID: <Text style={styles.value}>{user.ff_uid}</Text></Text>
        <Text style={styles.label}>Name: <Text style={styles.value}>{user.name}</Text></Text>
        <Text style={styles.label}>Mobile: <Text style={styles.value}>{user.mobile}</Text></Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="View My Winnings" onPress={() => navigation.navigate('Winnings')} />
        <Button title="Edit Profile" onPress={() => Alert.alert("TODO", "Implement edit profile functionality.")} />
        <Button title="Upload UPI QR" onPress={() => Alert.alert("TODO", "Implement UPI QR upload.")} />
        <View style={{marginTop: 20}}>
          <Button title="Logout" onPress={logout} color="red" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  label: {
    fontSize: 18,
    marginBottom: 12,
    color: '#333',
    fontWeight: 'bold',
  },
  value: {
    fontWeight: 'normal',
    color: '#555',
  },
  buttonContainer: {
    width: '100%',
  }
});

export default ProfileScreen;