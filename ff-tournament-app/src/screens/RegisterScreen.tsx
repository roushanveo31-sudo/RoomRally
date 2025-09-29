import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';
import { useAuth } from '../contexts/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const RegisterScreen = ({ navigation }: Props) => {
  const [ff_uid, setFfUid] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [player_type, setPlayerType] = useState('free'); // Default value
  const [ff_level, setFfLevel] = useState('');
  const [experience_years, setExperience] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await register({
        ff_uid,
        name,
        mobile,
        password,
        player_type,
        ff_level: parseInt(ff_level),
        experience_years: parseInt(experience_years),
      });
      Alert.alert("Registration Successful", "You can now log in with your credentials.");
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Player Account</Text>
      <TextInput style={styles.input} placeholder="Free Fire UID" value={ff_uid} onChangeText={setFfUid} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Mobile Number" value={mobile} onChangeText={setMobile} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TextInput style={styles.input} placeholder="Free Fire Level" value={ff_level} onChangeText={setFfLevel} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Years of Experience" value={experience_years} onChangeText={setExperience} keyboardType="numeric" />
      {/* TODO: Replace with a proper Picker component */}
      <TextInput style={styles.input} placeholder="Player Type (e.g., rusher)" value={player_type} onChangeText={setPlayerType} />

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <Button title="Register" onPress={handleRegister} />
      )}

      <Button
        title="Already have an account? Login"
        onPress={() => navigation.navigate('Login')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
});

export default RegisterScreen;