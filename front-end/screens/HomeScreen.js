import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, SafeAreaView, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api';
import { MaterialIcons, Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';

export default function HomeScreen({ navigation, route }) {
  const { client } = route.params;
  const [contactList, setContactList] = useState([]);

  const loadContacts = async () => {
    const res = await api.get('/clients');
    setContactList(res.data.filter(c => c.id !== client.id));
  };

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [])
  );

  const renderHeader = () => (
    <View>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8e8e8e" style={styles.searchIcon} />
        <TextInput
          placeholder="Rechercher"
          placeholderTextColor="#8e8e8e"
          style={styles.searchInput}
        />
      </View>

      {/* Stories */}
      <View style={styles.storiesContainer}>
        <TouchableOpacity style={styles.storyAdd}>
          <View style={styles.storyAddInner}>
            <Ionicons name="add" size={28} color="#0084ff" />
          </View>
          <Text style={styles.storyText}>Créer une story</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <View style={{ flexDirection: 'row', gap: 15 }}>
          <TouchableOpacity>
            <MaterialCommunityIcons name="facebook" color="#0084ff" size={30} />
          </TouchableOpacity>
          <TouchableOpacity>
            <Feather name="edit" size={24} color="#0084ff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* FlatList optimisée */}
      <FlatList
        data={contactList}
        keyExtractor={item => 'contact-' + item.id}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            onPress={() => navigation.navigate('ChatScreen', { receiver: item, client })}
          >
            <Image
              source={{ uri: item.avatar || `https://i.pravatar.cc/300?u=${item.id}` }}
              style={styles.chatAvatar}
            />
            <View style={styles.chatContent}>
              <Text style={styles.chatName}>{item.name}</Text>
              <Text style={styles.chatLastMessage}>Dernier message...</Text>
            </View>
            <Text style={styles.chatTime}>12:30</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      {/* Navigation bas */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navButton}>
          <MaterialIcons name="chat" size={28} color="#0084ff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('CreateGroup', { client })}>
          <MaterialIcons name="group-add" size={28} color="#8e8e8e" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.navButton} onPress={() => navigation.replace('Login')}>
          <MaterialIcons name="logout" size={28} color="#8e8e8e" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 55,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#000' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    borderRadius: 20,
    marginHorizontal: 15,
    marginVertical: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#000' },
  storiesContainer: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 8,
    borderBottomColor: '#f2f2f2',
  },
  storyAdd: { alignItems: 'center', marginRight: 15 },
  storyAddInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  storyText: { marginTop: 5, fontSize: 12 },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  chatAvatar: { width: 60, height: 60, borderRadius: 30, marginRight: 15 },
  chatContent: { flex: 1 },
  chatName: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  chatLastMessage: { fontSize: 14, color: '#8e8e8e', marginTop: 3 },
  chatTime: { fontSize: 12, color: '#8e8e8e' },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#f2f2f2',
    backgroundColor: '#fff',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  navButton: { alignItems: 'center', padding: 5 },
});
