import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../App';

export default function ResultsScreen({ navigation }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'results'));
      const resultsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setResults(resultsData);
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  // Web-compatible alert function
  const showAlert = (title, message, onConfirm = null, onCancel = null) => {
    console.log('Showing alert:', title, message);
    if (Platform.OS === 'web') {
      if (onConfirm) {
        const result = window.confirm(`${title}\n\n${message}`);
        if (result && onConfirm) onConfirm();
        else if (!result && onCancel) onCancel();
      } else {
        window.alert(`${title}\n\n${message}`);
      }
    } else {
      Alert.alert(
        title,
        message,
        onConfirm ? [
          { text: 'না', style: 'cancel', onPress: onCancel },
          { text: 'হ্যাঁ', onPress: onConfirm }
        ] : [{ text: 'OK' }]
      );
    }
  };

  const handleDetailsPress = (item) => {
    console.log('Details pressed for:', item.examName);
    showAlert(
      'বিস্তারিত ফলাফল',
      `পরীক্ষা: ${item.examName}\nতারিখ: ${item.date}\nপ্রাপ্ত নম্বর: ${item.marksObtained}/${item.totalMarks}\nপার্সেন্টেজ: ${item.percentage}%\nর্যাঙ্ক: #${item.rank}\nস্ট্যাটাস: ${item.status}\n\nসঠিক উত্তর: ${item.marksObtained}\nভুল উত্তর: ${item.totalMarks - item.marksObtained}`
    );
  };

  const handleRetakeExam = (item) => {
    console.log('Retake pressed for:', item.examName);
    showAlert(
      'পুনরায় পরীক্ষা দিন',
      `আপনি কি "${item.examName}" পরীক্ষাটি পুনরায় দিতে চান?`,
      () => {
        console.log('Starting retake exam:', item.examName);
        navigation.navigate('QuestionBank', { 
          examType: item.examName.includes('BCS') ? 'BCS' : 'Bank',
          topicName: item.examName,
          examName: item.examName
        });
      }
    );
  };

  const calculateOverallStats = () => {
    let totalMarks = 0;
    let totalObtained = 0;
    let totalExams = results.length;
    
    results.forEach(item => {
      totalMarks += item.totalMarks;
      totalObtained += item.marksObtained;
    });
    
    const overallPercentage = totalMarks > 0 ? (totalObtained / totalMarks) * 100 : 0;
    const passedCount = results.filter(item => item.status === 'Passed').length;
    const passRate = totalExams > 0 ? (passedCount / totalExams) * 100 : 0;
    
    return { totalExams, overallPercentage: overallPercentage.toFixed(1), passRate: passRate.toFixed(1), passedCount };
  };

  const renderResult = ({ item }) => {
    return (
      <View style={styles.resultCard}>
        <Text style={styles.examName}>{item.examName}</Text>
        <Text style={styles.examDate}>{item.date}</Text>
        
        <View style={styles.scoreContainer}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>প্রাপ্ত নম্বর</Text>
            <Text style={styles.scoreValue}>{item.marksObtained}/{item.totalMarks}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>পার্সেন্টেজ</Text>
            <Text style={styles.scoreValue}>{item.percentage}%</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>র‌্যাঙ্ক</Text>
            <Text style={styles.scoreValue}>#{item.rank}</Text>
          </View>
        </View>

        <View style={[styles.statusBadge, item.status === 'Passed' ? styles.passed : styles.failed]}>
          <Text style={[styles.statusText, item.status === 'Passed' ? styles.passedText : styles.failedText]}>
            {item.status === 'Passed' ? 'পাস ✓' : 'ফেল ✗'}
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={styles.detailsButton} 
            onPress={() => handleDetailsPress(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.detailsButtonText}>বিস্তারিত ফলাফল</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.retakeButton} 
            onPress={() => handleRetakeExam(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.retakeButtonText}>পুনরায় দিন</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const stats = calculateOverallStats();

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
        <Text style={styles.headerTitle}>আমার ফলাফল</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Overall Statistics Summary */}
      {results.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>সামগ্রিক ফলাফল</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{stats.totalExams}</Text>
              <Text style={styles.summaryLabel}>মোট পরীক্ষা</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{stats.passedCount}</Text>
              <Text style={styles.summaryLabel}>পাস</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{stats.passRate}%</Text>
              <Text style={styles.summaryLabel}>পাস রেট</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{stats.overallPercentage}%</Text>
              <Text style={styles.summaryLabel}>গড় স্কোর</Text>
            </View>
          </View>
        </View>
      )}

      <FlatList 
        data={results} 
        renderItem={renderResult} 
        keyExtractor={item => item.id} 
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>কোনো ফলাফল নেই</Text>
            <Text style={styles.emptySubText}>পরীক্ষা দেওয়ার পরে ফলাফল এখানে দেখাবে</Text>
            <TouchableOpacity 
              style={styles.goToExamButton}
              onPress={() => navigation.navigate('ExamsMain')}
              activeOpacity={0.7}
            >
              <Text style={styles.goToExamButtonText}>পরীক্ষা দিন</Text>
            </TouchableOpacity>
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
  summaryCard: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    marginBottom: 0,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#666666',
  },
  list: {
    padding: 15,
  },
  resultCard: {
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
    marginBottom: 5,
  },
  examDate: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 15,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  scoreBox: {
    flex: 1,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 15,
  },
  passed: {
    backgroundColor: '#E8F5E9',
  },
  failed: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  passedText: {
    color: '#50C878',
  },
  failedText: {
    color: '#FF6B6B',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  detailsButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: '#4A90E2',
    fontWeight: '600',
    fontSize: 14,
  },
  retakeButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  retakeButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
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
  goToExamButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  goToExamButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});