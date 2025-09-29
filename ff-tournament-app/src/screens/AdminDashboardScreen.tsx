import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const AdminDashboardScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>
      <Button
        title="Create Tournament"
        onPress={() => navigation.navigate('CreateTournament')}
      />
      <Button
        title="View Registrations"
        onPress={() => { /* Navigate to a new screen for this */ }}
      />
      <Button
        title="Announce Winners"
        onPress={() => navigation.navigate('AnnounceWinner', { tournamentId: 1 })} // Pass a mock tournamentId for now
      />
      <Button
        title="Logout"
        onPress={() => { /* Handle admin logout */ }}
        color="red"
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
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
});

export default AdminDashboardScreen;