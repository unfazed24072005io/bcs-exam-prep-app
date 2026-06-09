import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../App';

export default function AllExamsScreen({ navigation }) {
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

  // Handle question paper button press
  const handleQuestionPaper = (item) => {
    console.log('Question Paper pressed for:', item.name);
    navigation.navigate('QuestionBank', { 
      examType: item.type,
      examName: item.name,
      topicName: item.name
    });
  };

  // Handle syllabus button press
  const handleSyllabus = (item) => {
    console.log('Syllabus pressed for:', item.name);
    navigation.navigate('Syllabus', { 
      examType: item.type,
      examName: item.name,
      syllabus: item.syllabus
    });
  };

  const renderExam = ({ item }) => (
    <View style={styles.examCard}>
      <Text style={styles.examName}>{item.name}</Text>
      <Text style={styles.examDetails}>{item.type} পরীক্ষা</Text>
      <Text style={styles.examDate}>{item.date}</Text>
      <View style={styles.examInfo}>
        <Text style={styles.infoText}>প্রশ্ন: {item.questions} টি</Text>
        <Text style={styles.infoText}>সময়: {item.time} মিনিট</Text>
      </View>
      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={styles.questionBtn}
          onPress={() => handleQuestionPaper(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.questionBtnText}>প্রশ্নপত্র</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.syllabusBtn}
          onPress={() => handleSyllabus(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.syllabusBtnText}>সিলেবাস</Text>
        </TouchableOpacity>
      </View>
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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>সকল এক্সাম</Text>
        <View style={{ width: 40 }} />
      </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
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
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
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
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  questionBtn: {
    flex: 1,
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  questionBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  syllabusBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  syllabusBtnText: {
    color: '#4A90E2',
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