import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MyCoursesScreen({ navigation }) {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEnrolledCourses();
  }, []);

  const loadEnrolledCourses = async () => {
    try {
      // Load enrolled courses from AsyncStorage
      const savedCourses = await AsyncStorage.getItem('enrolledCourses');
      if (savedCourses) {
        setEnrolledCourses(JSON.parse(savedCourses));
      } else {
        // Demo enrolled courses
        const demoCourses = [
          {
            id: '1',
            name: 'বিসিএস ক্যারিয়ার কোর্স',
            type: 'BCS',
            enrolledDate: '2024-01-10',
            progress: 65,
            totalModules: 12,
            completedModules: 8,
            image: '📚',
            instructor: 'ড. মোহাম্মদ আলী',
            duration: '৬ মাস'
          },
          {
            id: '2',
            name: 'ব্যাংক জব সলিউশন',
            type: 'Bank',
            enrolledDate: '2024-01-15',
            progress: 40,
            totalModules: 8,
            completedModules: 3,
            image: '🏦',
            instructor: 'প্রফেসর রফিকুল ইসলাম',
            duration: '৪ মাস'
          }
        ];
        setEnrolledCourses(demoCourses);
        await AsyncStorage.setItem('enrolledCourses', JSON.stringify(demoCourses));
      }
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCoursePress = (course) => {
    navigation.navigate('CourseContent', { course });
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#50C878';
    if (progress >= 50) return '#4A90E2';
    return '#FF9800';
  };

  const renderCourseCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.courseCard}
      onPress={() => handleCoursePress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.courseHeader}>
        <Text style={styles.courseIcon}>{item.image}</Text>
        <View style={styles.courseInfo}>
          <Text style={styles.courseName}>{item.name}</Text>
          <Text style={styles.courseType}>{item.type}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>অগ্রগতি</Text>
          <Text style={styles.progressPercent}>{item.progress}%</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${item.progress}%`, backgroundColor: getProgressColor(item.progress) }]} />
        </View>
        <Text style={styles.moduleText}>{item.completedModules}/{item.totalModules} মডিউল সম্পন্ন</Text>
      </View>

      <View style={styles.courseFooter}>
        <Text style={styles.instructorText}>👨‍🏫 {item.instructor}</Text>
        <Text style={styles.enrolledDate}>এনরোল: {item.enrolledDate}</Text>
      </View>

      <View style={styles.continueButton}>
        <Text style={styles.continueButtonText}>চালিয়ে যান →</Text>
      </View>
    </TouchableOpacity>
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
        <Text style={styles.headerTitle}>আমার কোর্সসমূহ</Text>
        <Text style={styles.headerSubtitle}>{enrolledCourses.length} টি এনরোলড কোর্স</Text>
      </View>

      <FlatList
        data={enrolledCourses}
        renderItem={renderCourseCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>কোনো কোর্স এনরোল করেননি</Text>
            <Text style={styles.emptySubText}>কোর্স এনরোল করতে হোম পেজ থেকে কোর্স সিলেক্ট করুন</Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => navigation.navigate('হোম')}
            >
              <Text style={styles.browseButtonText}>ব্রাউজ করুন</Text>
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
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  list: {
    padding: 15,
  },
  courseCard: {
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
  courseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  courseIcon: {
    fontSize: 40,
    marginRight: 15,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  courseType: {
    fontSize: 13,
    color: '#4A90E2',
    fontWeight: '600',
  },
  progressSection: {
    marginBottom: 15,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: '#666666',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4A90E2',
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
  moduleText: {
    fontSize: 11,
    color: '#999999',
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  instructorText: {
    fontSize: 12,
    color: '#666666',
  },
  enrolledDate: {
    fontSize: 11,
    color: '#999999',
  },
  continueButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  continueButtonText: {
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
    textAlign: 'center',
  },
  browseButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});