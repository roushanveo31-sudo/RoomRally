import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button } from 'react-native';
import { supabase } from '../api/supabase';

interface Winnings {
  total_winnings: number;
  paid_winnings: number;
  balance: number;
}

const WinningsScreen = () => {
  const [winnings, setWinnings] = useState<Winnings | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock current user
  const currentUser = { ff_uid: 'test_ff_001' };

  useEffect(() => {
    const fetchWinnings = async () => {
      const { data, error } = await supabase
        .from('winnings')
        .select('total_winnings, paid_winnings, balance')
        .eq('player_ff_uid', currentUser.ff_uid)
        .single();

      if (error && error.code !== 'PGRST116') { // Ignore 'exact one row' error if no record exists
        console.error('Error fetching winnings:', error);
      } else {
        setWinnings(data);
      }
      setLoading(false);
    };

    fetchWinnings();
  }, []);

  if (loading) {
    return <ActivityIndicator style={styles.centered} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Winnings</Text>
      {winnings ? (
        <View style={styles.card}>
          <Text style={styles.winningsText}>Total Earned: ₹{winnings.total_winnings}</Text>
          <Text style={styles.winningsText}>Total Paid Out: ₹{winnings.paid_winnings}</Text>
          <Text style={styles.balanceText}>Current Balance: ₹{winnings.balance}</Text>
        </View>
      ) : (
        <Text>No winnings record found.</Text>
      )}
      <Button title="Request Payout" onPress={() => { /* TODO: Implement payout request */ }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  card: {
    width: '100%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 20,
  },
  winningsText: {
    fontSize: 18,
    marginBottom: 10,
  },
  balanceText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
  },
});

export default WinningsScreen;