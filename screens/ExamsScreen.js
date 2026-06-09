import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../App';

export default function ExamsScreen({ navigation }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'exams'));
      const examsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExams(examsData);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle start exam button press
  const handleStartExam = (item) => {
    console.log('Start Exam pressed for:', item.name);
    
    // Web-compatible alert
    if (Platform.OS === 'web') {
      const confirm = window.confirm(`"${item.name}" পরীক্ষা শুরু করতে চান?\n\nপ্রশ্ন: ${item.questions} টি\nসময়: ${item.time} মিনিট`);
      if (confirm) {
        navigation.navigate('QuestionBank', { 
          examType: item.type,
          examName: item.name,
          topicName: item.name
        });
      }
    } else {
      Alert.alert(
        'পরীক্ষা শুরু',
        `${item.name}\nপ্রশ্ন: ${item.questions} টি\nসময়: ${item.time} মিনিট\n\nশুরু করতে চান?`,
        [
          { text: 'না', style: 'cancel' },
          { 
            text: 'হ্যাঁ', 
            onPress: () => {
              navigation.navigate('QuestionBank', { 
                examType: item.type,
                examName: item.name,
                topicName: item.name
              });
            }
          }
        ]
      );
    }
  };

  const renderExam = ({ item }) => (
    <View style={styles.examCard}>
      <View style={styles.examCardHeader}>
        <Text style={styles.examName}>{item.name}</Text>
        {item.status === 'live' && (
          <View style={styles.liveBadge}>
            <Text style={styles.liveBadgeText}>লাইভ</Text>
          </View>
        )}
      </View>
      <Text style={styles.examDetails}>{item.type} পরীক্ষা</Text>
      <Text style={styles.examDate}>{item.date}</Text>
      <View style={styles.examInfo}>
        <Text style={styles.infoText}>প্রশ্ন: {item.questions} টি</Text>
        <Text style={styles.infoText}>সময়: {item.time} মিনিট</Text>
      </View>
      <TouchableOpacity 
        style={styles.startButton}
        onPress={() => handleStartExam(item)}
        activeOpacity={0.7}
      >
        <Text style={styles.startButtonText}>পরীক্ষা শুরু করুন</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>লোড হচ্ছে...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={exams}
        renderItem={renderExam}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>কোনো এক্সাম নেই</Text>
            <Text style={styles.emptySubText}>শীঘ্রই নতুন এক্সাম যোগ হবে</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    fontSize: 16,
    color: '#4A90E2',
  },
  list: {
    padding: 15,
  },
  examCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  examCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    flex: 1,
  },
  liveBadge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  liveBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  examDetails: {
    fontSize: 14,
    color: '#4A90E2',
    marginBottom: 5,
  },
  examDate: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 12,
  },
  examInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  infoText: {
    fontSize: 13,
    color: '#666666',
  },
  startButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 20,
  },
});