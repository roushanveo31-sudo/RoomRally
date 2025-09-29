import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MyTicketsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Tickets</Text>
      <Text>Your registered tournament tickets will appear here.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
});

export default MyTicketsScreen;