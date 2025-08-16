import React, { useState, useEffect } from 'react';
import { 
  View, 
  TextInput, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  SafeAreaView,
  Image,
  ScrollView
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import api from '../api';

export default function CreateGroupScreen({ navigation, route }) {
  const { client } = route.params;
  const [groupName, setGroupName] = useState('');
  const [contacts, setContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const res = await api.get('/clients');
        setContacts(res.data.filter(c => c.id !== client.id));
      } catch (err) {
        console.error(err);
        Alert.alert('Erreur', 'Impossible de récupérer les contacts');
      }
    };
    loadContacts();
  }, []);

  const toggleContact = (id) => {
    setSelectedContacts(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const createGroup = async () => {
    if (!groupName.trim()) return Alert.alert('Erreur', 'Veuillez entrer un nom de groupe');
    try {
      await api.post('/groups', { name: groupName, members: selectedContacts });
      Alert.alert('Succès', 'Groupe créé avec succès !');
      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert('Erreur', 'Impossible de créer le groupe');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#0084ff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouveau groupe</Text>
        <TouchableOpacity onPress={createGroup} disabled={selectedContacts.length === 0}>
          <Text style={[styles.createButton, selectedContacts.length === 0 && styles.disabledButton]}>
            Créer
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.groupInfo}>
          <View style={styles.groupAvatar}>
            <MaterialIcons name="group" size={40} color="#0084ff" />
          </View>
          <TextInput
            style={styles.groupNameInput}
            placeholder="Nom du groupe"
            placeholderTextColor="#8e8e8e"
            value={groupName}
            onChangeText={setGroupName}
          />
        </View>

        {selectedContacts.length > 0 && (
          <View style={styles.selectedSection}>
            <Text style={styles.sectionTitle}>Membres sélectionnés ({selectedContacts.length})</Text>
            <FlatList
              horizontal
              data={contacts.filter(c => selectedContacts.includes(c.id))}
              keyExtractor={item => `selected-${item.id}`}
              renderItem={({ item }) => (
                <View style={styles.selectedMember}>
                  <Image 
                    source={{ uri: item.avatar || `https://i.pravatar.cc/150?u=${item.id}` }} 
                    style={styles.selectedMemberAvatar} 
                  />
                  <Text style={styles.selectedMemberName}>{item.name.split(' ')[0]}</Text>
                </View>
              )}
            />
          </View>
        )}

        <View style={styles.contactsSection}>
          <Text style={styles.sectionTitle}>Contacts</Text>
          <FlatList
            data={contacts}
            keyExtractor={item => `contact-${item.id}`}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.contactItem}
                onPress={() => toggleContact(item.id)}
              >
                <Image 
                  source={{ uri: item.avatar || `https://i.pravatar.cc/150?u=${item.id}` }} 
                  style={styles.contactAvatar} 
                />
                <Text style={styles.contactName}>{item.name}</Text>
                <View style={[
                  styles.checkbox,
                  selectedContacts.includes(item.id) && styles.checkboxSelected
                ]}>
                  {selectedContacts.includes(item.id) && (
                    <Ionicons name="checkmark" size={18} color="white" />
                  )}
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 35, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  createButton: { color: '#0084ff', fontSize: 18, fontWeight: 'bold' },
  disabledButton: { color: '#8e8e8e' },
  content: { flex: 1, paddingHorizontal: 15 },
  groupInfo: { flexDirection: 'row', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' },
  groupAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#e5f2ff', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  groupNameInput: { flex: 1, fontSize: 18, paddingVertical: 10 },
  selectedSection: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#8e8e8e', marginBottom: 10 },
  selectedMember: { alignItems: 'center', marginRight: 15 },
  selectedMemberAvatar: { width: 50, height: 50, borderRadius: 25, marginBottom: 5 },
  selectedMemberName: { fontSize: 12 },
  contactsSection: { paddingVertical: 15 },
  contactItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  contactAvatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15 },
  contactName: { flex: 1, fontSize: 16 },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: '#ccc', justifyContent: 'center', alignItems: 'center' },
  checkboxSelected: { backgroundColor: '#0084ff', borderColor: '#0084ff' },
});
