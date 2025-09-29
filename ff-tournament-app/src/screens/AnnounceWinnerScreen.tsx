import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

const AnnounceWinnerScreen = ({ navigation, route }) => {
  // const { tournamentId } = route.params; // Tournament ID would be passed in
  const [ffUid, setFfUid] = useState('');
  const [rank, setRank] = useState('');
  const [kills, setKills] = useState('');
  const [prize, setPrize] = useState('');

  const handleAnnounceWinner = async () => {
    // TODO: Call a Supabase Edge Function to award the winner
    // The function will create a 'winners' record and update the player's 'winnings'
    Alert.alert(
      "Winner Announced",
      `Player ${ffUid} has been awarded ${prize} for rank ${rank}. (Simulation)`
    );
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Announce Winner</Text>
      <TextInput
        style={styles.input}
        placeholder="Player FF UID"
        value={ffUid}
        onChangeText={setFfUid}
      />
      <TextInput
        style={styles.input}
        placeholder="Rank"
        value={rank}
        onChangeText={setRank}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Kills"
        value={kills}
        onChangeText={setKills}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Prize Amount"
        value={prize}
        onChangeText={setPrize}
        keyboardType="numeric"
      />
      <Button title="Announce Winner" onPress={handleAnnounceWinner} />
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
    fontWeight: 'bold',
    marginBottom: 24,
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

export default AnnounceWinnerScreen;