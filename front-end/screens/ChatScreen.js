import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  Image,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';

const mergeMessages = (oldMsgs, newMsgs) => {
  const map = new Map();
  [...oldMsgs, ...newMsgs].forEach(msg => {
    if (!msg || !msg.content) return;
    if (!msg.id) msg.id = `local-${Date.now()}-${Math.random()}`;
    map.set(msg.id, msg);
  });
  return Array.from(map.values());
};

export default function ChatScreen({ route, navigation }) {
  const { receiver } = route.params;
  const [client, setClient] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const flatListRef = useRef(null);

  useEffect(() => {
    const loadClient = async () => {
      const clientData = await AsyncStorage.getItem('client');
      if (clientData) setClient(JSON.parse(clientData));
    };
    loadClient();
  }, []);

  useEffect(() => {
    if (!client) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [client]);

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    if (!client) return;
    try {
      const res = await api.get(`/messages/${receiver.id}?sender_id=${client.id}`);
      if (res.data) {
        setMessages(prev => mergeMessages(prev, res.data));
      }
    } catch (err) {
      console.error('Erreur récupération messages:', err.response?.data || err.message);
    }
  };

  const sendMessage = async () => {
    if (!messageText.trim() || !client) return;

    const tempMsg = {
      id: `local-${Date.now()}-${Math.random()}`,
      sender_id: client.id,
      receiver_id: receiver.id,
      content: messageText,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, tempMsg]);
    setMessageText('');

    try {
      const res = await api.post('/messages', {
        sender_id: client.id,
        receiver_id: receiver.id,
        content: tempMsg.content,
      });

      setMessages(prev =>
        prev.map(msg => (msg.id === tempMsg.id ? res.data : msg))
      );
    } catch (err) {
      console.error(err);
      Alert.alert('Erreur', 'Le message n\'a pas pu être envoyé.');
      setMessages(prev => prev.filter(msg => msg.id !== tempMsg.id));
    }
  };

  const renderMessage = ({ item }) => {
    if (!item || !item.sender_id || !item.content) return null;
    const isMine = item.sender_id === client?.id;

    return (
      <View style={[styles.msgContainer, isMine ? styles.myMsgContainer : styles.theirMsgContainer]}>
        {!isMine && (
          <Image
            source={{ uri: receiver.avatar || `https://i.pravatar.cc/300?u=${receiver.id}` }}
            style={styles.avatar}
          />
        )}
        <View style={[styles.msgBubble, isMine ? styles.myMsgBubble : styles.theirMsgBubble]}>
          <Text style={[styles.msgText, isMine ? styles.myMsgText : styles.theirMsgText]}>
            {item.content}
          </Text>
          <Text style={[styles.msgTime, isMine ? styles.myMsgTime : styles.theirMsgTime]}>
            {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  if (!client) return <Text>Chargement...</Text>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#0084ff" />
        </TouchableOpacity>
        <Image
          source={{ uri: receiver.avatar || `https://i.pravatar.cc/300?u=${receiver.id}` }}
          style={styles.headerAvatar}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{receiver.name}</Text>
          <Text style={styles.headerStatus}>En ligne</Text>
        </View>
        <TouchableOpacity>
          <Feather name="video" size={24} color="#0084ff" style={styles.headerIcon} />
        </TouchableOpacity>
        <TouchableOpacity>
          <MaterialIcons name="call" size={24} color="#0084ff" style={styles.headerIcon} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.messagesContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages.filter(m => m && m.content && m.sender_id)}
          renderItem={renderMessage}
          keyExtractor={item => item.id.toString()}
          onContentSizeChange={scrollToBottom}
          contentContainerStyle={styles.messagesList}
        />
      </KeyboardAvoidingView>

      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.inputIcon}>
          <Ionicons name="add" size={28} color="#0084ff" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Tapez un message..."
          placeholderTextColor="#8e8e8e"
          value={messageText}
          onChangeText={setMessageText}
          multiline
        />
        <TouchableOpacity style={styles.inputIcon}>
          <Ionicons name="camera" size={28} color="#0084ff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.inputIcon}>
          <Ionicons name="mic" size={28} color="#0084ff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.sendButton}
          onPress={sendMessage}
          disabled={!messageText.trim()}
        >
          <MaterialIcons
            name={messageText.trim() ? "send" : "tag-faces"}
            size={28}
            color={messageText.trim() ? "#0084ff" : "#8e8e8e"}
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 45, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, marginHorizontal: 15 },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 18, fontWeight: 'bold' },
  headerStatus: { fontSize: 14, color: '#8e8e8e' },
  headerIcon: { marginLeft: 20 },
  messagesContainer: { flex: 1 },
  messagesList: { padding: 15 },
  msgContainer: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 15, maxWidth: '80%' },
  myMsgContainer: { alignSelf: 'flex-end' },
  theirMsgContainer: { alignSelf: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, marginRight: 8 },
  msgBubble: { padding: 12, borderRadius: 18 },
  myMsgBubble: { backgroundColor: '#0084ff', borderBottomRightRadius: 4 },
  theirMsgBubble: { backgroundColor: '#f1f1f1', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 16 },
  myMsgText: { color: '#fff' },
  theirMsgText: { color: '#000' },
  msgTime: { fontSize: 12, marginTop: 4, textAlign: 'right' },
  myMsgTime: { color: '#e2f3ff' },
  theirMsgTime: { color: '#8e8e8e' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, borderColor: '#f2f2f2', backgroundColor: '#fff' },
  input: { flex: 1, backgroundColor: '#f2f2f2', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, maxHeight: 100, fontSize: 16 },
  inputIcon: { marginHorizontal: 8 },
  sendButton: { marginLeft: 8 },
});
