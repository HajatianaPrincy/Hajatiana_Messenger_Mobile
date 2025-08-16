import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView,
  Image,
  StatusBar
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import api from '../api';

export default function GroupListScreen({ navigation, route }) {
  const { currentClient } = route.params;
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    fetchGroups();
    const unsubscribe = navigation.addListener('focus', fetchGroups);
    return unsubscribe;
  }, [navigation]);

  const fetchGroups = async () => {
    try { 
      const res = await api.get('/groups'); 
      setGroups(res.data); 
    } catch (err) { 
      console.error(err); 
    }
  };

  const openGroupChat = (group) => navigation.navigate('GroupChat', { group, client: currentClient });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Groupes</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateGroup', { client: currentClient })}
        >
          <MaterialIcons name="group-add" size={28} color="#0084ff" />
        </TouchableOpacity>
      </View>

      {/* Groups List */}
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.groupItem} 
            onPress={() => openGroupChat(item)}
          >
            <View style={styles.groupAvatar}>
              <MaterialIcons name="group" size={32} color="#0084ff" />
            </View>
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{item.name}</Text>
              <Text style={styles.groupMembers}>
                {item.members?.length || 0} membres • Dernier message...
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8e8e8e" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="group" size={60} color="#e5e5e5" />
            <Text style={styles.emptyText}>Aucun groupe disponible</Text>
            <Text style={styles.emptySubtext}>Créez un groupe pour commencer à discuter</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  createButton: {
    padding: 5,
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  groupAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e5f2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 3,
  },
  groupMembers: {
    fontSize: 14,
    color: '#8e8e8e',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#8e8e8e',
    marginTop: 15,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8e8e8e',
    marginTop: 5,
    textAlign: 'center',
  },
});