import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../App';

export default function SyllabusScreen({ route, navigation }) {
  const { examType, examName } = route.params || {};
  const [syllabus, setSyllabus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    fetchSyllabus();
  }, []);

  const fetchSyllabus = async () => {
    try {
      // Fetch syllabus from Firestore
      const syllabusRef = collection(db, 'syllabus');
      const q = query(syllabusRef, where('examType', '==', examType));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const syllabusData = querySnapshot.docs[0].data();
        setSyllabus(syllabusData);
        setTopics(syllabusData.topics || []);
      } else {
        // Demo syllabus data if not in Firebase
        setTopics(getDefaultTopics(examType));
      }
    } catch (error) {
      console.error('Error fetching syllabus:', error);
      setTopics(getDefaultTopics(examType));
    } finally {
      setLoading(false);
    }
  };

  const getDefaultTopics = (type) => {
    const syllabusMap = {
      'BCS': [
        { id: 1, name: 'বাংলা সাহিত্য', weight: '২০%', description: 'সাহিত্যের ইতিহাস, কবিতা, উপন্যাস, নাটক' },
        { id: 2, name: 'ইংরেজি সাহিত্য', weight: '১৫%', description: 'গ্রামার, ভোকাবুলারি, কম্প্রিহেনশন' },
        { id: 3, name: 'গণিত', weight: '১৫%', description: 'পাটিগণিত, বীজগণিত, জ্যামিতি' },
        { id: 4, name: 'সাধারণ জ্ঞান', weight: '২০%', description: 'বিজ্ঞান, প্রযুক্তি, খেলাধুলা, বিনোদন' },
        { id: 5, name: 'বাংলাদেশ বিষয়াবলি', weight: '১৫%', description: 'ইতিহাস, ভূগোল, অর্থনীতি, সংবিধান' },
        { id: 6, name: 'আন্তর্জাতিক বিষয়াবলি', weight: '১৫%', description: 'বিশ্ব ইতিহাস, আন্তর্জাতিক সংস্থা, বৈদেশিক সম্পর্ক' }
      ],
      'Bank': [
        { id: 1, name: 'গণিত', weight: '২৫%', description: 'পাটিগণিত, লাভ-ক্ষতি, সুদ-কষা' },
        { id: 2, name: 'ইংরেজি', weight: '২০%', description: 'গ্রামার, রিডিং কম্প্রিহেনশন' },
        { id: 3, name: 'সাধারণ জ্ঞান', weight: '২০%', description: 'কারেন্ট অ্যাফেয়ার্স, বিজ্ঞান' },
        { id: 4, name: 'বাংলাদেশ বিষয়াবলি', weight: '২০%', description: 'অর্থনীতি, ব্যাংকিং ব্যবস্থা' },
        { id: 5, name: 'কম্পিউটার', weight: '১৫%', description: 'মৌলিক কম্পিউটার জ্ঞান, আইটি' }
      ],
      'Primary': [
        { id: 1, name: 'বাংলা', weight: '২৫%', description: 'ব্যাকরণ, সাহিত্য, রচনা' },
        { id: 2, name: 'ইংরেজি', weight: '২০%', description: 'গ্রামার, ভোকাবুলারি' },
        { id: 3, name: 'গণিত', weight: '২০%', description: 'প্রাথমিক গণিত' },
        { id: 4, name: 'সাধারণ জ্ঞান', weight: '২০%', description: 'সাধারণ বিজ্ঞান, পরিবেশ' },
        { id: 5, name: 'শিশু মনোবিজ্ঞান', weight: '১৫%', description: 'শিক্ষণ পদ্ধতি, মনোবিজ্ঞান' }
      ]
    };
    return syllabusMap[type] || syllabusMap['BCS'];
  };

  const handleTopicPress = (topicName) => {
    navigation.navigate('QuestionBank', { 
      examType: examType,
      topicName: topicName,
      examName: examName 
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>সিলেবাস লোড হচ্ছে...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>সিলেবাস</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.examInfoCard}>
        <Text style={styles.examName}>{examName || examType} পরীক্ষার সিলেবাস</Text>
        <Text style={styles.examType}>{examType}</Text>
      </View>

      <View style={styles.syllabusCard}>
        <Text style={styles.sectionTitle}>পূর্ণাঙ্গ সিলেবাস</Text>
        <Text style={styles.sectionDesc}>
          নিম্নোক্ত বিষয়গুলো পরীক্ষার জন্য অত্যন্ত গুরুত্বপূর্ণ। প্রতিটি বিষয়ে ক্লিক করে 
          বিস্তারিত প্রশ্নব্যাংক দেখুন এবং প্র্যাকটিস করুন।
        </Text>

        {topics.map((topic, index) => (
          <TouchableOpacity 
            key={topic.id || index} 
            style={styles.topicCard}
            onPress={() => handleTopicPress(topic.name)}
          >
            <View style={styles.topicHeader}>
              <Text style={styles.topicNumber}>{index + 1}</Text>
              <Text style={styles.topicName}>{topic.name}</Text>
              <Text style={styles.topicWeight}>{topic.weight}</Text>
            </View>
            <Text style={styles.topicDesc}>{topic.description}</Text>
            <View style={styles.topicFooter}>
              <Text style={styles.practiceLink}>প্রশ্নব্যাংক দেখুন →</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.importantNote}>
        <Text style={styles.noteTitle}>গুরুত্বপূর্ণ তথ্য</Text>
        <Text style={styles.noteText}>
          • সিলেবাস সম্পূর্ণভাবে পরীক্ষার সর্বশেষ প্যাটার্ন অনুযায়ী প্রস্তুত করা হয়েছে{'\n'}
          • প্রতিটি বিষয়ের জন্য আলাদা প্রশ্নব্যাংক রয়েছে{'\n'}
          • নিয়মিত সিলেবাস আপডেট করা হয়{'\n'}
          • মক টেস্টে সিলেবাসের সব বিষয় কাভার করা হয়েছে
        </Text>
      </View>

      <TouchableOpacity 
        style={styles.fullTestButton}
        onPress={() => navigation.navigate('QuestionBank', { 
          examType: examType,
          topicName: 'সকল বিষয়',
          examName: examName 
        })}
      >
        <Text style={styles.fullTestButtonText}>সম্পূর্ণ মক টেস্ট দিন</Text>
      </TouchableOpacity>

      <View style={styles.footerSpacing} />
    </ScrollView>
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
  examInfoCard: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    alignItems: 'center',
  },
  examName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
    textAlign: 'center',
  },
  examType: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
  },
  syllabusCard: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  sectionDesc: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 20,
  },
  topicCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  topicNumber: {
    width: 28,
    height: 28,
    backgroundColor: '#4A90E2',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 28,
    borderRadius: 14,
    marginRight: 10,
    fontWeight: 'bold',
  },
  topicName: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  topicWeight: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  topicDesc: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 8,
  },
  topicFooter: {
    alignItems: 'flex-end',
  },
  practiceLink: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: '600',
  },
  importantNote: {
    backgroundColor: '#FFF3E0',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 10,
  },
  noteText: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 22,
  },
  fullTestButton: {
    backgroundColor: '#4A90E2',
    margin: 15,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  fullTestButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footerSpacing: {
    height: 20,
  },
});