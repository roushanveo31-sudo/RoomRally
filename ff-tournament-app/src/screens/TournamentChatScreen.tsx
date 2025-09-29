import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import { supabase } from '../api/supabase';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation';

interface Message {
  id: number;
  sender_ff_uid: string;
  message: string;
  sent_at: string;
}

type TournamentChatScreenRouteProp = RouteProp<RootStackParamList, 'TournamentChat'>;

const TournamentChatScreen = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const route = useRoute<TournamentChatScreenRouteProp>();
  const { tournamentId } = route.params;

  // Mock current user
  const currentUser = { ff_uid: 'test_ff_001' };

  useEffect(() => {
    // Fetch initial messages for this tournament
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('tournament_chat_messages')
        .select('*')
        .eq('tournament_id', tournamentId)
        .order('sent_at', { ascending: true });
      if (error) console.error('Error fetching messages:', error);
      else setMessages(data as Message[]);
    };

    fetchMessages();

    // Subscribe to new messages for this tournament
    const subscription = supabase
      .channel(`public:tournament_chat_messages:tournament_id=eq.${tournamentId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tournament_chat_messages',
          filter: `tournament_id=eq.${tournamentId}`,
        },
        (payload) => {
          setMessages((currentMessages) => [...currentMessages, payload.new as Message]);
          flatListRef.current?.scrollToEnd({ animated: true });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [tournamentId]);

  const handleSend = async () => {
    if (newMessage.trim().length === 0) return;

    const { error } = await supabase
      .from('tournament_chat_messages')
      .insert({
        tournament_id: tournamentId,
        sender_ff_uid: currentUser.ff_uid,
        message: newMessage.trim(),
      });

    if (error) {
      console.error('Error sending message:', error);
    } else {
      setNewMessage('');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tournament Chat</Text>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.messageBubble}>
            <Text style={styles.sender}>{item.sender_ff_uid}</Text>
            <Text>{item.message}</Text>
          </View>
        )}
        style={styles.messageList}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={newMessage}
          onChangeText={setNewMessage}
          placeholder="Type a message..."
        />
        <Button title="Send" onPress={handleSend} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  messageList: { flex: 1 },
  messageBubble: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 8,
    maxWidth: '80%',
  },
  sender: { fontWeight: 'bold' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: '#ccc', paddingTop: 10 },
  input: { flex: 1, height: 40, borderColor: 'gray', borderWidth: 1, borderRadius: 20, paddingHorizontal: 15, marginRight: 10 },
});

export default TournamentChatScreen;