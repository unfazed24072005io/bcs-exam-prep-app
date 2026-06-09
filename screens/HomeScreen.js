import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Dimensions
} from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../App';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [liveExams, setLiveExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 12500,
    passRate: 78,
    activeCourses: 12
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch exams
      const examsSnapshot = await getDocs(collection(db, 'exams'));
      const examsList = examsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLiveExams(examsList.slice(0, 5));

      // Fetch courses
      const coursesSnapshot = await getDocs(collection(db, 'courses'));
      const coursesList = coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(coursesList);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const renderExamCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.examCarouselCard}
      onPress={() => navigation.navigate('Syllabus', { 
        examType: item.type, 
        examName: item.name 
      })}
    >
      <View style={styles.examCardHeader}>
        <Text style={styles.examCardName}>{item.name}</Text>
      </View>
      <View style={styles.examCardBody}>
        <Text style={styles.examCardType}>{item.type} পরীক্ষা</Text>
        <Text style={styles.examCardDate}>{item.date}</Text>
        <View style={styles.examCardStats}>
          <Text style={styles.statText}>{item.questions} টি প্রশ্ন</Text>
          <Text style={styles.statText}>{item.time} মিনিট</Text>
        </View>
        {item.status === 'live' && (
          <View style={styles.liveBadge}>
            <Text style={styles.liveBadgeText}>লাইভ</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>বিসিএস প্রস্তুতি</Text>
        <Text style={styles.headerSubtitle}>আপনার ক্যারিয়ার সঙ্গী</Text>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalStudents}+</Text>
          <Text style={styles.statLabel}>শিক্ষার্থী</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.passRate}%</Text>
          <Text style={styles.statLabel}>পাস রেট</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.activeCourses}</Text>
          <Text style={styles.statLabel}>এক্টিভ কোর্স</Text>
        </View>
      </View>

      {/* Live Exams Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>লাইভ এক্সাম</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllExams')}>
            <Text style={styles.seeAllText}>সব এক্সাম দেখুন</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={liveExams}
          renderItem={renderExamCard}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContainer}
        />
      </View>

      {/* Course Categories */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>কোর্স ক্যাটাগরি</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllCourses')}>
            <Text style={styles.seeAllText}>সব দেখুন</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.courseGrid}>
          {courses.map(course => (
            <TouchableOpacity 
              key={course.id} 
              style={styles.courseCard}
              onPress={() => navigation.navigate('CourseDetail', { course: course })}
            >
              <Text style={styles.courseName}>{course.name}</Text>
              <Text style={styles.courseDuration}>{course.duration}</Text>
              <Text style={styles.courseModules}>{course.modules} টি মডিউল</Text>
              <View style={styles.coursePrice}>
                <Text style={styles.priceText}>{course.price} টাকা</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Practice Section */}
      <View style={styles.practiceSection}>
        <Text style={styles.practiceTitle}>প্র্যাকটিস টেস্ট</Text>
        <Text style={styles.practiceDescription}>আপনার প্রস্তুতি যাচাই করতে নিন নিয়মিত টেস্ট</Text>
        <View style={styles.practiceFeatures}>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>৫০০+ প্রশ্ন</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>২০টি টেস্ট</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>ডিটেইলড এনালাইসিস</Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.practiceButton}
          onPress={() => navigation.navigate('Practice')}
        >
          <Text style={styles.practiceButtonText}>এখনই প্র্যাকটিস শুরু করুন</Text>
        </TouchableOpacity>
      </View>

      {/* Results Preview */}
      <TouchableOpacity 
        style={styles.resultsPreview}
        onPress={() => navigation.navigate('Results')}
      >
        <Text style={styles.resultsPreviewTitle}>আপনার ফলাফল দেখুন</Text>
        <Text style={styles.resultsPreviewDesc}>সর্বশেষ পরীক্ষার ফলাফল এবং অগ্রগতি</Text>
        <View style={styles.resultsButton}>
          <Text style={styles.resultsButtonText}>ফলাফল দেখুন</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: -25,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
  },
  section: {
    marginTop: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  seeAllText: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
  },
  carouselContainer: {
    paddingLeft: 20,
    paddingRight: 10,
  },
  examCarouselCard: {
    width: width - 80,
    marginRight: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  examCardHeader: {
    backgroundColor: '#4A90E2',
    padding: 20,
  },
  examCardName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  examCardBody: {
    padding: 20,
  },
  examCardType: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 5,
  },
  examCardDate: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 10,
  },
  examCardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  statText: {
    fontSize: 12,
    color: '#666666',
  },
  liveBadge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 15,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  liveBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  courseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    gap: 15,
  },
  courseCard: {
    width: (width - 45) / 2,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    marginBottom: 15,
  },
  courseName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  courseDuration: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 5,
  },
  courseModules: {
    fontSize: 11,
    color: '#999999',
    marginBottom: 10,
  },
  coursePrice: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  practiceSection: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  practiceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  practiceDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 15,
  },
  practiceFeatures: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: '600',
  },
  practiceButton: {
    backgroundColor: '#4A90E2',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  practiceButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultsPreview: {
    backgroundColor: '#4A90E2',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  resultsPreviewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  resultsPreviewDesc: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 15,
  },
  resultsButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  resultsButtonText: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
});