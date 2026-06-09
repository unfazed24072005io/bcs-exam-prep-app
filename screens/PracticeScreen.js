import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../App';

export default function PracticeScreen({ navigation }) {
  const [subjects, setSubjects] = useState([
    { id: 1, name: 'বাংলা সাহিত্য', totalQuestions: 500, completed: 325, percentage: 65, color: '#4A90E2', examType: 'BCS' },
    { id: 2, name: 'ইংরেজি ভাষা', totalQuestions: 450, completed: 290, percentage: 64, color: '#50C878', examType: 'BCS' },
    { id: 3, name: 'গণিত', totalQuestions: 600, completed: 420, percentage: 70, color: '#FF6B6B', examType: 'Bank' },
    { id: 4, name: 'সাধারণ জ্ঞান', totalQuestions: 800, completed: 560, percentage: 70, color: '#9B59B6', examType: 'BCS' },
    { id: 5, name: 'বাংলাদেশ বিষয়াবলি', totalQuestions: 400, completed: 280, percentage: 70, color: '#FF9800', examType: 'BCS' },
    { id: 6, name: 'আন্তর্জাতিক বিষয়াবলি', totalQuestions: 350, completed: 210, percentage: 60, color: '#00BCD4', examType: 'BCS' },
    { id: 7, name: 'কম্পিউটার ও তথ্য প্রযুক্তি', totalQuestions: 300, completed: 180, percentage: 60, color: '#795548', examType: 'Bank' },
    { id: 8, name: 'নৈতিকতা ও সুশাসন', totalQuestions: 250, completed: 125, percentage: 50, color: '#607D8B', examType: 'BCS' },
  ]);
  
  const [dailyChallenges, setDailyChallenges] = useState([
    { id: 1, title: 'দৈনিক চ্যালেঞ্জ', description: 'আজকের ২০টি প্রশ্ন সমাধান করুন', reward: '+৫০ পয়েন্ট', completed: false },
    { id: 2, title: 'সাপ্তাহিক টেস্ট', description: '৫০টি প্রশ্ন ৬০ মিনিটে', reward: '+২০০ পয়েন্ট', completed: false },
  ]);

  const [practiceStats, setPracticeStats] = useState({
    totalPractice: 124,
    totalCorrect: 98,
    averageScore: 79,
    streak: 7,
    weeklyGoal: 65,
    weeklyProgress: 52
  });

  // Web-compatible alert function
  const showAlert = (title, message, onConfirm = null) => {
    if (Platform.OS === 'web') {
      const result = window.confirm(`${title}\n\n${message}`);
      if (result && onConfirm) {
        onConfirm();
      }
    } else {
      Alert.alert(
        title,
        message,
        [
          { text: 'না', style: 'cancel' },
          { text: 'হ্যাঁ', onPress: onConfirm }
        ]
      );
    }
  };

  // Handle subject practice
  const handleSubjectPractice = (subject) => {
    console.log('Subject practice clicked:', subject.name);
    navigation.navigate('QuestionBank', { 
      examType: subject.examType,
      topicName: subject.name,
      examName: subject.name
    });
  };

  // Handle challenge start
  const handleChallengeStart = (challenge) => {
    console.log('Challenge clicked:', challenge.title);
    if (challenge.completed) {
      showAlert('ইতিমধ্যে সম্পন্ন', 'আপনি এই চ্যালেঞ্জ ইতিমধ্যে সম্পন্ন করেছেন!');
    } else {
      showAlert(
        'চ্যালেঞ্জ শুরু',
        `${challenge.title} শুরু করতে চান?`,
        () => {
          console.log('Starting challenge:', challenge.title);
          navigation.navigate('QuestionBank', { 
            examType: 'BCS',
            topicName: challenge.title,
            examName: challenge.title
          });
        }
      );
    }
  };

  // Handle quick practice
  const handleQuickPractice = (type, questions, time) => {
    console.log('Quick practice clicked:', type);
    showAlert(
      `${type} শুরু করুন`,
      `${questions}টি প্রশ্ন - ${time} মিনিট`,
      () => {
        console.log('Starting quick practice:', type);
        navigation.navigate('QuestionBank', { 
          examType: 'BCS',
          topicName: type,
          examName: type
        });
      }
    );
  };

  // Handle recommended practice
  const handleRecommendedPractice = () => {
    console.log('Recommended practice clicked');
    navigation.navigate('QuestionBank', { 
      examType: 'BCS',
      topicName: 'নৈতিকতা ও সুশাসন',
      examName: 'নৈতিকতা ও সুশাসন'
    });
  };

  const renderSubjectCard = (subject) => (
    <TouchableOpacity 
      key={subject.id} 
      style={styles.subjectCard} 
      activeOpacity={0.7}
      onPress={() => handleSubjectPractice(subject)}
    >
      <View style={styles.subjectHeader}>
        <Text style={styles.subjectName}>{subject.name}</Text>
        <Text style={styles.subjectProgress}>{subject.completed}/{subject.totalQuestions}</Text>
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${subject.percentage}%`, backgroundColor: subject.color }]} />
      </View>
      <View style={styles.subjectStats}>
        <Text style={styles.subjectPercentage}>{subject.percentage}% সম্পন্ন</Text>
        <Text style={styles.subjectRemaining}>{subject.totalQuestions - subject.completed} টি বাকি</Text>
      </View>
      <View style={styles.practiceNowButton}>
        <Text style={styles.practiceNowText}>প্র্যাকটিস শুরু করুন</Text>
      </View>
    </TouchableOpacity>
  );

  const renderChallenge = (challenge) => (
    <View key={challenge.id} style={[styles.challengeCard, challenge.completed && styles.challengeCompleted]}>
      <View style={styles.challengeInfo}>
        <Text style={styles.challengeTitle}>{challenge.title}</Text>
        <Text style={styles.challengeDesc}>{challenge.description}</Text>
        <Text style={styles.challengeReward}>{challenge.reward}</Text>
      </View>
      <TouchableOpacity 
        style={[styles.challengeButton, challenge.completed && styles.challengeButtonCompleted]}
        onPress={() => handleChallengeStart(challenge)}
        activeOpacity={0.7}
      >
        <Text style={styles.challengeButtonText}>
          {challenge.completed ? 'সম্পন্ন' : 'স্টার্ট'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>প্র্যাকটিস</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Practice Stats Card */}
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>আপনার প্র্যাকটিস পরিসংখ্যান</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statsGridItem}>
            <Text style={styles.statsGridNumber}>{practiceStats.totalPractice}</Text>
            <Text style={styles.statsGridLabel}>মোট প্র্যাকটিস</Text>
          </View>
          <View style={styles.statsGridItem}>
            <Text style={styles.statsGridNumber}>{practiceStats.totalCorrect}</Text>
            <Text style={styles.statsGridLabel}>সঠিক উত্তর</Text>
          </View>
          <View style={styles.statsGridItem}>
            <Text style={styles.statsGridNumber}>{practiceStats.averageScore}%</Text>
            <Text style={styles.statsGridLabel}>গড় স্কোর</Text>
          </View>
          <View style={styles.statsGridItem}>
            <Text style={styles.statsGridNumber}>{practiceStats.streak}</Text>
            <Text style={styles.statsGridLabel}>টানা দিন</Text>
          </View>
        </View>
        
        <View style={styles.weeklyGoal}>
          <View style={styles.weeklyGoalHeader}>
            <Text style={styles.weeklyGoalTitle}>সাপ্তাহিক লক্ষ্য</Text>
            <Text style={styles.weeklyGoalValue}>{practiceStats.weeklyProgress}/{practiceStats.weeklyGoal}</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(practiceStats.weeklyProgress / practiceStats.weeklyGoal) * 100}%`, backgroundColor: '#4A90E2' }]} />
          </View>
        </View>
      </View>

      {/* Daily Challenges */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>দৈনিক চ্যালেঞ্জ</Text>
        {dailyChallenges.map(renderChallenge)}
      </View>

      {/* Quick Practice */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>দ্রুত প্র্যাকটিস</Text>
        <View style={styles.quickPracticeGrid}>
          <TouchableOpacity 
            style={styles.quickPracticeCard} 
            onPress={() => handleQuickPractice('র্যাপিড টেস্ট', 10, 10)}
            activeOpacity={0.7}
          >
            <Text style={styles.quickPracticeTitle}>র্যাপিড টেস্ট</Text>
            <Text style={styles.quickPracticeDesc}>১০টি প্রশ্ন - ১০ মিনিট</Text>
            <View style={styles.quickPracticeButton}>
              <Text style={styles.quickPracticeButtonText}>স্টার্ট</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickPracticeCard} 
            onPress={() => handleQuickPractice('মক টেস্ট', 50, 60)}
            activeOpacity={0.7}
          >
            <Text style={styles.quickPracticeTitle}>মক টেস্ট</Text>
            <Text style={styles.quickPracticeDesc}>৫০টি প্রশ্ন - ৬০ মিনিট</Text>
            <View style={styles.quickPracticeButton}>
              <Text style={styles.quickPracticeButtonText}>স্টার্ট</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickPracticeCard} 
            onPress={() => handleQuickPractice('প্রিভিয়াস ইয়ার', 30, 45)}
            activeOpacity={0.7}
          >
            <Text style={styles.quickPracticeTitle}>প্রিভিয়াস ইয়ার</Text>
            <Text style={styles.quickPracticeDesc}>পূর্ববর্তী প্রশ্নসমূহ</Text>
            <View style={styles.quickPracticeButton}>
              <Text style={styles.quickPracticeButtonText}>স্টার্ট</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickPracticeCard} 
            onPress={() => handleQuickPractice('ইউনিট টেস্ট', 20, 30)}
            activeOpacity={0.7}
          >
            <Text style={styles.quickPracticeTitle}>ইউনিট টেস্ট</Text>
            <Text style={styles.quickPracticeDesc}>বিষয়ভিত্তিক টেস্ট</Text>
            <View style={styles.quickPracticeButton}>
              <Text style={styles.quickPracticeButtonText}>স্টার্ট</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Subject-wise Practice */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>বিষয়ভিত্তিক প্র্যাকটিস</Text>
        {subjects.map(renderSubjectCard)}
      </View>

      {/* Recommended Practice */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>সুপারিশকৃত প্র্যাকটিস</Text>
        <View style={styles.recommendedCard}>
          <Text style={styles.recommendedTitle}>দুর্বল বিষয়গুলোতে ফোকাস করুন</Text>
          <Text style={styles.recommendedDesc}>আপনার সবচেয়ে কম স্কোর করা বিষয়: নৈতিকতা ও সুশাসন</Text>
          <TouchableOpacity 
            style={styles.recommendedButton} 
            onPress={handleRecommendedPractice}
            activeOpacity={0.7}
          >
            <Text style={styles.recommendedButtonText}>এখনই প্র্যাকটিস করুন</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footerSpacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  statsCard: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statsGridItem: {
    flex: 1,
    alignItems: 'center',
  },
  statsGridNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  statsGridLabel: {
    fontSize: 11,
    color: '#666666',
  },
  weeklyGoal: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 15,
  },
  weeklyGoalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weeklyGoalTitle: {
    fontSize: 13,
    color: '#666666',
  },
  weeklyGoalValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  challengeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  challengeCompleted: {
    backgroundColor: '#E8F5E9',
    opacity: 0.7,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  challengeDesc: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 5,
  },
  challengeReward: {
    fontSize: 11,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  challengeButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  challengeButtonCompleted: {
    backgroundColor: '#50C878',
  },
  challengeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  quickPracticeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickPracticeCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  quickPracticeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  quickPracticeDesc: {
    fontSize: 11,
    color: '#666666',
    marginBottom: 12,
  },
  quickPracticeButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  quickPracticeButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  subjectCard: {
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subjectName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
  },
  subjectProgress: {
    fontSize: 12,
    color: '#666666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  subjectStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  subjectPercentage: {
    fontSize: 11,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  subjectRemaining: {
    fontSize: 11,
    color: '#999999',
  },
  practiceNowButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#4A90E2',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  practiceNowText: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 12,
  },
  recommendedCard: {
    backgroundColor: '#E8F5E9',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  recommendedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  recommendedDesc: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 15,
  },
  recommendedButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  recommendedButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  footerSpacing: {
    height: 20,
  },
});