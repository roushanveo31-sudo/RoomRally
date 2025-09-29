import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import { supabase } from '../api/supabase';
import { useAuth } from '../contexts/AuthContext';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../navigation';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type DetailScreenRouteProp = RouteProp<RootStackParamList, 'TournamentDetail'>;
type DetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TournamentDetail'>;

const TournamentDetailScreen = () => {
  const route = useRoute<DetailScreenRouteProp>();
  const navigation = useNavigation<DetailScreenNavigationProp>();
  const { tournamentId } = route.params;
  const { user } = useAuth();

  const [tournament, setTournament] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);

      // Fetch tournament details
      const { data: tournamentData, error: tournamentError } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .single();

      if (tournamentError) {
        Alert.alert('Error', 'Failed to fetch tournament details.');
        console.error(tournamentError);
        setLoading(false);
        return;
      }
      setTournament(tournamentData);

      // Check if user is registered for this tournament
      const { data: registrationData, error: registrationError } = await supabase
        .from('registrations')
        .select('id')
        .eq('tournament_id', tournamentId)
        .eq('player_ff_uid', user.id) // Assuming user.id maps to player_ff_uid
        .single();

      setIsRegistered(!!registrationData);
      setLoading(false);
    };

    fetchData();
  }, [tournamentId, user]);

  const handleJoinTournament = async () => {
    if (!user || !tournament) {
      Alert.alert('Error', 'User or tournament data is not available.');
      return;
    }

    try {
      // Step 1: Create a payment order on your server
      const { data: order, error: orderError } = await supabase.functions.invoke('create-payment-order', {
        body: {
          amount: tournament.entry_fee,
          receipt: `tkt_${tournament.id}_${user.id}`,
          notes: {
            tournament_id: tournament.id,
            player_ff_uid: user.id, // Pass user.id to be stored in payment notes for the webhook
          },
        },
      });

      if (orderError) {
        throw new Error(orderError.message);
      }

      // Step 2: Open Razorpay Checkout
      const options = {
        description: tournament.title,
        image: 'https://example.com/your_logo.png', // Replace with your app's logo URL
        currency: 'INR',
        key: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        name: 'FF Tournament App',
        order_id: order.id,
        prefill: {
          email: user.email,
          contact: user.phone || '',
          name: user.user_metadata?.name || 'Player',
        },
        theme: { color: '#F37254' },
      };

      RazorpayCheckout.open(options)
        .then((data) => {
          Alert.alert('Payment Successful', `You are now registered for the tournament!`);
          // The webhook will handle creating the registration record.
          // We can optimistically update the UI to reflect the registration.
          setIsRegistered(true);
        })
        .catch((error) => {
          console.error('Razorpay Error:', error);
          Alert.alert('Payment Failed', `Code: ${error.code}\nDescription: ${error.description}`);
        });
    } catch (error) {
      Alert.alert('Error', `Could not initiate payment: ${error.message}`);
      console.error('Payment initiation error:', error);
    }
  };

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" />;
  }

  if (!tournament) {
    return (
      <View style={styles.centered}>
        <Text>Tournament not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tournament.title}</Text>
      <Text style={styles.description}>{tournament.description}</Text>
      <Text style={styles.fee}>Entry Fee: ₹{tournament.entry_fee}</Text>
      <Text style={styles.rules}>{tournament.rules}</Text>

      {isRegistered ? (
        <View>
          {tournament.room_id && (
            <>
              <Text style={styles.roomDetails}>Room ID: {tournament.room_id}</Text>
              <Text style={styles.roomDetails}>Room Pass: {tournament.room_pass}</Text>
            </>
          )}
          <Button
            title="Go to Tournament Chat"
            onPress={() => navigation.navigate('TournamentChat', { tournamentId: tournament.id })}
          />
        </View>
      ) : (
        <Button title="Join Tournament" onPress={handleJoinTournament} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  description: { fontSize: 16, marginBottom: 16 },
  fee: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  rules: { fontSize: 14, fontStyle: 'italic', marginBottom: 24 },
  roomDetails: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
});

export default TournamentDetailScreen;