import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CourseDetailScreen({ route, navigation }) {
  const { course } = route.params;
  const [showFullSyllabus, setShowFullSyllabus] = useState(false);

  console.log('CourseDetailScreen loaded with course:', course);

  const handleEnroll = async () => {
    console.log('Enroll button pressed!');
    
    const enrollCourse = async () => {
      try {
        // Get existing enrolled courses
        const savedCourses = await AsyncStorage.getItem('enrolledCourses');
        let enrolledCourses = savedCourses ? JSON.parse(savedCourses) : [];
        
        // Check if already enrolled
        const alreadyEnrolled = enrolledCourses.some(c => c.id === course.id);
        
        if (alreadyEnrolled) {
          if (Platform.OS === 'web') {
            window.alert('আপনি ইতিমধ্যে এই কোর্সে এনরোল করেছেন!');
          } else {
            Alert.alert('ইতিমধ্যে এনরোল করা', 'আপনি ইতিমধ্যে এই কোর্সে এনরোল করেছেন।');
          }
          navigation.navigate('MyCoursesMain');
          return;
        }
        
        // Add new course with enrollment data
        const newCourse = {
          ...course,
          enrolledDate: new Date().toISOString().split('T')[0],
          progress: 0,
          completedModules: 0,
          totalModules: course.modules || 10,
          image: course.type === 'BCS' ? '📚' : (course.type === 'Bank' ? '🏦' : '🏫'),
          instructor: course.type === 'BCS' ? 'ড. মোহাম্মদ আলী' : (course.type === 'Bank' ? 'প্রফেসর রফিকুল ইসলাম' : 'মিসেস জান্নাতুল ফেরদৌস'),
        };
        
        enrolledCourses.push(newCourse);
        await AsyncStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
        
        if (Platform.OS === 'web') {
          window.alert('সফল! আপনি সফলভাবে কোর্সে এনরোল করেছেন।');
        } else {
          Alert.alert('সফল!', 'আপনি সফলভাবে কোর্সে এনরোল করেছেন।');
        }
        
        // Navigate to My Courses
        navigation.navigate('MyCoursesMain');
      } catch (error) {
        console.error('Error saving enrollment:', error);
        if (Platform.OS === 'web') {
          window.alert('এনরোল করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        } else {
          Alert.alert('ত্রুটি', 'এনরোল করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        }
      }
    };
    
    // For web, use window.confirm as fallback
    if (Platform.OS === 'web') {
      const confirm = window.confirm(`আপনি কি "${course?.name || 'this course'}" কোর্সে এনরোল করতে চান?`);
      if (confirm) {
        await enrollCourse();
      }
    } else {
      // Mobile alert
      Alert.alert(
        'এনরোল করুন',
        `আপনি কি "${course?.name || 'this course'}" কোর্সে এনরোল করতে চান?`,
        [
          {
            text: 'না',
            style: 'cancel',
          },
          {
            text: 'হ্যাঁ',
            onPress: enrollCourse,
          },
        ],
      );
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>কোর্স বিস্তারিত</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.courseInfo}>
        <Text style={styles.courseName}>{course?.name || 'Course Name'}</Text>
        <Text style={styles.courseType}>{course?.type || 'Course Type'} কোর্স</Text>
        
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>সময়কাল</Text>
            <Text style={styles.infoValue}>{course?.duration || 'N/A'}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>মোট মডিউল</Text>
            <Text style={styles.infoValue}>{course?.modules || 0} টি</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>কোর্স ফি</Text>
            <Text style={styles.infoValue}>{course?.price || 0} টাকা</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>কোর্স সিলেবাস</Text>
        {course?.syllabus && course.syllabus.length > 0 ? (
          course.syllabus.map((topic, index) => (
            <View key={index} style={styles.syllabusItem}>
              <Text style={styles.syllabusNumber}>{index + 1}</Text>
              <Text style={styles.syllabusText}>{topic}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noDataText}>সিলেবাস পাওয়া যায়নি</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>কোর্স সম্পর্কে</Text>
        <Text style={styles.description}>
          এই কোর্সটি {course?.type || 'এই'} পরীক্ষার জন্য সম্পূর্ণ প্রস্তুতি প্রদান করে। 
          বিশেষজ্ঞ শিক্ষকদের দ্বারা তৈরি ভিডিও লেকচার, প্র্যাকটিস টেস্ট এবং 
          মডেল টেস্ট সহ সম্পূর্ণ গাইডলাইন প্রদান করা হবে।
        </Text>
      </View>

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>কোর্স ফিচারস</Text>
        <View style={styles.featureItem}>
          <Text style={styles.featureBullet}>✓</Text>
          <Text style={styles.featureText}>লাইভ ক্লাস এবং রেকর্ডেড ভিডিও</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureBullet}>✓</Text>
          <Text style={styles.featureText}>প্র্যাকটিস টেস্ট এবং কুইজ</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureBullet}>✓</Text>
          <Text style={styles.featureText}>সাপ্তাহিক অ্যাসেসমেন্ট</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureBullet}>✓</Text>
          <Text style={styles.featureText}>পার্সোনালাইজড স্টাডি প্ল্যান</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureBullet}>✓</Text>
          <Text style={styles.featureText}>২৪/৭ সাপোর্ট এবং গাইডেন্স</Text>
        </View>
      </View>

      {/* Enroll Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.enrollNowButton} 
          onPress={handleEnroll}
          activeOpacity={0.7}
        >
          <Text style={styles.enrollNowText}>এখনই এনরোল করুন</Text>
        </TouchableOpacity>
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
  courseInfo: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  courseName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  courseType: {
    fontSize: 14,
    color: '#4A90E2',
    marginBottom: 20,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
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
  syllabusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  syllabusNumber: {
    width: 25,
    height: 25,
    backgroundColor: '#4A90E2',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 25,
    borderRadius: 12.5,
    marginRight: 12,
    fontWeight: 'bold',
    overflow: 'hidden',
  },
  syllabusText: {
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  noDataText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 10,
  },
  description: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 22,
  },
  featuresSection: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureBullet: {
    fontSize: 16,
    color: '#4A90E2',
    marginRight: 10,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: 14,
    color: '#666666',
  },
  buttonContainer: {
    paddingHorizontal: 15,
    marginTop: 10,
  },
  enrollNowButton: {
    backgroundColor: '#4A90E2',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  enrollNowText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  footerSpacing: {
    height: 30,
  },
});