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
import { Ionicons, MaterialIcons, Feather, FontAwesome } from '@expo/vector-icons';
import api from '../api';

export default function GroupChatScreen({ route, navigation }) {
  const { group, client } = route.params;
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const flatListRef = useRef(null);

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  const fetchMessages = async () => {
    try {
      if (!group?.id) return;
      const res = await api.get(`/groups/${group.id}/messages`);
      if (res.data) setMessages(res.data);
    } catch (err) {
      console.error('Erreur chargement messages du groupe:', err.response?.data || err.message);
      Alert.alert('Erreur', 'Impossible de charger les messages du groupe');
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!messageText.trim()) return;

    const tempMessage = {
      id: `local-${Date.now()}`,
      sender_id: client.id,
      content: messageText,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, tempMessage]);
    setMessageText('');

    try {
      const res = await api.post(`/groups/${group.id}/messages`, {
        sender_id: client.id,
        content: tempMessage.content,
      });
      setMessages(prev => [...prev.filter(m => m.id !== tempMessage.id), res.data]);
    } catch (err) {
      console.error('Erreur envoi message:', err.response?.data || err.message);
      Alert.alert('Erreur', 'Impossible d\'envoyer le message');
      setMessages(prev => prev.filter(m => m.id !== tempMessage.id));
    }
  };

  const renderMessageItem = ({ item }) => {
    const isMine = item.sender_id === client.id;
    const sender = group.members?.find(m => m.id === item.sender_id) || { name: 'Unknown' };
    
    return (
      <View style={[styles.messageContainer, isMine ? styles.myMessageContainer : styles.theirMessageContainer]}>
        {!isMine && (
          <Image 
            source={{ uri: sender.avatar || `https://i.pravatar.cc/300?u=${sender.id}` }}
            style={styles.avatar}
          />
        )}
        <View style={[styles.messageBubble, isMine ? styles.myMessageBubble : styles.theirMessageBubble]}>
          {!isMine && <Text style={styles.senderName}>{sender.name}</Text>}
          <Text style={[styles.messageText, isMine ? styles.myMessageText : styles.theirMessageText]}>
            {item.content}
          </Text>
          <Text style={[styles.messageTime, isMine ? styles.myMessageTime : styles.theirMessageTime]}>
            {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#0084ff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.groupName}>{group.name}</Text>
          <Text style={styles.memberCount}>{group.members?.length || 0} membres</Text>
        </View>
        <TouchableOpacity>
          <Feather name="video" size={24} color="#0084ff" style={styles.headerIcon} />
        </TouchableOpacity>
        <TouchableOpacity>
          <MaterialIcons name="info" size={24} color="#0084ff" style={styles.headerIcon} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.messagesContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages.filter(m => m?.content)}
          renderItem={renderMessageItem}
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
          <FontAwesome name="picture-o" size={24} color="#0084ff" />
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
  header: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' },
  headerInfo: { flex: 1, marginHorizontal: 15 },
  groupName: { fontSize: 18, fontWeight: 'bold' },
  memberCount: { fontSize: 14, color: '#8e8e8e' },
  headerIcon: { marginLeft: 20 },
  messagesContainer: { flex: 1 },
  messagesList: { padding: 15 },
  messageContainer: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 15, maxWidth: '80%' },
  myMessageContainer: { alignSelf: 'flex-end' },
  theirMessageContainer: { alignSelf: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, marginRight: 8 },
  messageBubble: { padding: 12, borderRadius: 18 },
  myMessageBubble: { backgroundColor: '#0084ff', borderBottomRightRadius: 4 },
  theirMessageBubble: { backgroundColor: '#f1f1f1', borderBottomLeftRadius: 4 },
  senderName: { fontSize: 12, color: '#8e8e8e', marginBottom: 4 },
  messageText: { fontSize: 16 },
  myMessageText: { color: '#fff' },
  theirMessageText: { color: '#000' },
  messageTime: { fontSize: 12, marginTop: 4, textAlign: 'right' },
  myMessageTime: { color: '#e2f3ff' },
  theirMessageTime: { color: '#8e8e8e' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, borderColor: '#f2f2f2', backgroundColor: '#fff' },
  input: { flex: 1, backgroundColor: '#f2f2f2', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, maxHeight: 100, fontSize: 16 },
  inputIcon: { marginHorizontal: 8 },
  sendButton: { marginLeft: 8 },
});
