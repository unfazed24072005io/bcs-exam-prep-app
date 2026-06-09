import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../App';

export default function QuestionBankScreen({ route, navigation }) {
  const { examType, topicName, examName } = route.params || {};
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [currentTopic, setCurrentTopic] = useState(topicName || 'সকল বিষয়');

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      let q;
      if (examType) {
        q = query(collection(db, 'questions'), where('examType', '==', examType));
      } else {
        q = collection(db, 'questions');
      }
      
      const querySnapshot = await getDocs(q);
      let questionsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // If no data in Firebase, use demo questions
      if (questionsData.length === 0) {
        questionsData = getDemoQuestions();
      }
      
      setQuestions(questionsData);
      setFilteredQuestions(questionsData);
    } catch (error) {
      console.error('Error fetching questions:', error);
      setQuestions(getDemoQuestions());
      setFilteredQuestions(getDemoQuestions());
    } finally {
      setLoading(false);
    }
  };

  const getDemoQuestions = () => {
    return [
      {
        id: '1',
        examType: 'BCS',
        text: 'বাংলাদেশের জাতীয় সংসদের বর্তমান আসন সংখ্যা কত?',
        options: ['300', '350', '400', '450'],
        correct: 0,
        marks: 1,
        topic: 'বাংলাদেশ বিষয়াবলি'
      },
      {
        id: '2',
        examType: 'BCS',
        text: 'বায়ুমণ্ডলের সর্বাধিক পরিমাণে কোন গ্যাস রয়েছে?',
        options: ['অক্সিজেন', 'নাইট্রোজেন', 'কার্বন ডাই-অক্সাইড', 'আর্গন'],
        correct: 1,
        marks: 1,
        topic: 'সাধারণ জ্ঞান'
      },
      {
        id: '3',
        examType: 'BCS',
        text: 'মুক্তিযুদ্ধে বীরশ্রেষ্ঠ কয়জন?',
        options: ['৭ জন', '৮ জন', '৯ জন', '১০ জন'],
        correct: 0,
        marks: 1,
        topic: 'বাংলাদেশ বিষয়াবলি'
      },
      {
        id: '4',
        examType: 'Bank',
        text: 'বাংলাদেশ ব্যাংকের গভর্নর কে?',
        options: ['ড. আতিউর রহমান', 'ফজলে কবির', 'আব্দুর রউফ তালুকদার', 'শাহনেওয়াজ কায়েস'],
        correct: 0,
        marks: 1,
        topic: 'ব্যাংকিং'
      },
      {
        id: '5',
        examType: 'BCS',
        text: 'সংবিধানের কততম সংশোধনীতে সংসদে নারী আসন সংরক্ষণ করা হয়?',
        options: ['১৩তম', '১৪তম', '১৫তম', '১৬তম'],
        correct: 1,
        marks: 1,
        topic: 'বাংলাদেশ বিষয়াবলি'
      },
      {
        id: '6',
        examType: 'BCS',
        text: 'বাংলা ভাষার প্রথম ব্যাকরণ রচনা করেন কে?',
        options: ['ড. মুহম্মদ শহীদুল্লাহ', 'রবীন্দ্রনাথ ঠাকুর', 'রাজা রামমোহন রায়', 'মানোএল দা আসসুম্পসাঁও'],
        correct: 3,
        marks: 1,
        topic: 'বাংলা সাহিত্য'
      }
    ];
  };

  const handleAnswerSelect = (questionId, answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: answerIndex
    });
  };

  const calculateScore = () => {
    let correct = 0;
    filteredQuestions.forEach(question => {
      if (selectedAnswers[question.id] === question.correct) {
        correct++;
      }
    });
    return {
      correct,
      total: filteredQuestions.length,
      percentage: (correct / filteredQuestions.length) * 100,
      marks: correct
    };
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  const renderQuestion = ({ item }) => (
    <View style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionTopic}>{item.topic || 'সাধারণ'}</Text>
        <Text style={styles.questionMarks}>{item.marks} মার্ক্স</Text>
      </View>
      <Text style={styles.questionText}>{item.text}</Text>
      <View style={styles.optionsContainer}>
        {item.options.map((option, idx) => (
          <TouchableOpacity
            key={idx}
            style={[
              styles.optionButton,
              selectedAnswers[item.id] === idx && styles.selectedOption
            ]}
            onPress={() => handleAnswerSelect(item.id, idx)}
          >
            <Text style={[
              styles.optionLetter,
              selectedAnswers[item.id] === idx && styles.selectedOptionText
            ]}>
              {String.fromCharCode(65 + idx)}
            </Text>
            <Text style={[
              styles.optionText,
              selectedAnswers[item.id] === idx && styles.selectedOptionText
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>প্রশ্ন লোড হচ্ছে...</Text>
      </View>
    );
  }

  if (showResults) {
    const score = calculateScore();
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>ফলাফল</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.resultContainer}>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>মোট প্রশ্ন</Text>
            <Text style={styles.scoreValue}>{score.total}</Text>
            
            <Text style={styles.scoreLabel}>সঠিক উত্তর</Text>
            <Text style={styles.scoreValue}>{score.correct}</Text>
            
            <Text style={styles.scoreLabel}>প্রাপ্ত নম্বর</Text>
            <Text style={styles.scoreValue}>{score.marks}/{score.total}</Text>
            
            <Text style={styles.scoreLabel}>পার্সেন্টেজ</Text>
            <Text style={[styles.scoreValue, score.percentage >= 60 ? styles.passedScore : styles.failedScore]}>
              {score.percentage.toFixed(1)}%
            </Text>
            
            <View style={styles.resultStatus}>
              <Text style={[styles.statusText, score.percentage >= 60 ? styles.passedStatus : styles.failedStatus]}>
                {score.percentage >= 60 ? 'পাস ✅' : 'ফেল ❌'}
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.retryButton}
            onPress={resetQuiz}
          >
            <Text style={styles.retryButtonText}>পুনরায় চেষ্টা করুন</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.reviewButton}
            onPress={() => setShowResults(false)}
          >
            <Text style={styles.reviewButtonText}>উত্তরগুলো রিভিউ করুন</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>প্রশ্ন ব্যাংক</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.examInfo}>
        <Text style={styles.examName}>{examName || examType} পরীক্ষা</Text>
        <Text style={styles.topicName}>বিষয়: {currentTopic}</Text>
        <Text style={styles.questionCount}>মোট প্রশ্ন: {filteredQuestions.length} টি</Text>
        <Text style={styles.instruction}>
          প্রতিটি প্রশ্নের সঠিক উত্তর নির্বাচন করুন। শেষে "জমা দিন" বাটনে ক্লিক করুন।
        </Text>
      </View>

      <FlatList
        data={filteredQuestions}
        renderItem={renderQuestion}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity 
        style={styles.submitButton}
        onPress={() => setShowResults(true)}
      >
        <Text style={styles.submitButtonText}>জমা দিন</Text>
      </TouchableOpacity>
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
    marginTop: 10,
    fontSize: 14,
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
  examInfo: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  topicName: {
    fontSize: 14,
    color: '#4A90E2',
    marginBottom: 5,
  },
  questionCount: {
    fontSize: 13,
    color: '#666666',
    marginBottom: 8,
  },
  instruction: {
    fontSize: 12,
    color: '#999999',
    marginTop: 5,
    fontStyle: 'italic',
  },
  list: {
    padding: 15,
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionTopic: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: 'bold',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  questionMarks: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: 'bold',
  },
  questionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
    lineHeight: 24,
  },
  optionsContainer: {
    gap: 10,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedOption: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  optionLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E0E0E0',
    textAlign: 'center',
    lineHeight: 28,
    marginRight: 12,
    fontWeight: 'bold',
    color: '#666666',
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  selectedOptionText: {
    color: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#4A90E2',
    margin: 15,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  scoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
    elevation: 4,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 20,
  },
  passedScore: {
    color: '#50C878',
  },
  failedScore: {
    color: '#FF6B6B',
  },
  resultStatus: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  passedStatus: {
    color: '#50C878',
  },
  failedStatus: {
    color: '#FF6B6B',
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  reviewButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4A90E2',
    width: '100%',
    alignItems: 'center',
  },
  reviewButtonText: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 16,
  },
});