import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, Alert } from 'react-native';

const CreateTournamentScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [entryFee, setEntryFee] = useState('');
  const [maxPlayers, setMaxPlayers] = useState('');
  const [startTime, setStartTime] = useState('');
  // Add other fields like mode, type, rules, etc.

  const handleCreateTournament = async () => {
    // TODO: Implement tournament creation logic
    // This will call a Supabase Edge Function to create the tournament
    Alert.alert("Success", "Tournament created (simulation).");
    navigation.goBack();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Tournament</Text>
      <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Description" value={description} onChangeText={setDescription} multiline />
      <TextInput style={styles.input} placeholder="Entry Fee" value={entryFee} onChangeText={setEntryFee} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Max Players" value={maxPlayers} onChangeText={setMaxPlayers} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Start Time (YYYY-MM-DD HH:MM:SS)" value={startTime} onChangeText={setStartTime} />
      {/* TODO: Add pickers for mode and type */}
      <Button title="Create Tournament" onPress={handleCreateTournament} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
});

export default CreateTournamentScreen;