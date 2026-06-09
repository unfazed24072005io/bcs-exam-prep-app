import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';

export default function CourseContentScreen({ route, navigation }) {
  const { course } = route.params;
  const [activeTab, setActiveTab] = useState('classes');
  const [completedLessons, setCompletedLessons] = useState([]);

  // Sample course content data
  const courseContent = {
    classes: [
      { id: 1, title: 'ভিডিও লেকচার ১: কোর্স পরিচিতি', duration: '15:30', isLocked: false, isCompleted: true },
      { id: 2, title: 'ভিডিও লেকচার ২: বিষয়ভিত্তিক আলোচনা', duration: '25:45', isLocked: false, isCompleted: false },
      { id: 3, title: 'ভিডিও লেকচার ৩: গুরুত্বপূর্ণ টিপস', duration: '18:20', isLocked: false, isCompleted: false },
      { id: 4, title: 'ভিডিও লেকচার ৪: মক টেস্ট বিশ্লেষণ', duration: '22:10', isLocked: true, isCompleted: false },
    ],
    texts: [
      { id: 1, title: 'কোর্স গাইডলাইন ও সিলেবাস', pages: 15, isLocked: false },
      { id: 2, title: 'বাংলা সাহিত্যের ইতিহাস', pages: 25, isLocked: false },
      { id: 3, title: 'ইংরেজি গ্রামার সারসংক্ষেপ', pages: 20, isLocked: false },
      { id: 4, title: 'গণিত সূত্রাবলি', pages: 30, isLocked: true },
    ],
    mcq: [
      { id: 1, title: 'প্র্যাকটিস টেস্ট ১ - বাংলা', questions: 20, time: '20 মিনিট', isLocked: false },
      { id: 2, title: 'প্র্যাকটিস টেস্ট ২ - ইংরেজি', questions: 25, time: '25 মিনিট', isLocked: false },
      { id: 3, title: 'প্র্যাকটিস টেস্ট ৩ - গণিত', questions: 30, time: '30 মিনিট', isLocked: false },
      { id: 4, title: 'মডেল টেস্ট - সম্পূর্ণ সিলেবাস', questions: 100, time: '120 মিনিট', isLocked: true },
    ],
    resources: [
      { id: 1, title: 'নোটস - বোর্ড পরীক্ষার জন্য', type: 'PDF', size: '2.5 MB' },
      { id: 2, title: 'চিট শিট - গুরুত্বপূর্ণ সূত্র', type: 'PDF', size: '1.2 MB' },
      { id: 3, title: 'সিলেবাস ডাউনলোড', type: 'PDF', size: '0.8 MB' },
    ]
  };

  const handleMarkComplete = (item, type) => {
    Alert.alert(
      'কমপ্লিট মার্ক করুন',
      `"${item.title}" কি সম্পন্ন করেছেন?`,
      [
        { text: 'না', style: 'cancel' },
        { 
          text: 'হ্যাঁ', 
          onPress: () => {
            setCompletedLessons([...completedLessons, item.id]);
            Alert.alert('অভিনন্দন!', 'আপনি একটি লেসন সম্পন্ন করেছেন।');
          }
        }
      ]
    );
  };

  const handleStartQuiz = (quiz) => {
    Alert.alert(
      'কুইজ শুরু',
      `${quiz.title}\nপ্রশ্ন: ${quiz.questions} টি\nসময়: ${quiz.time}`,
      [
        { text: 'বাতিল', style: 'cancel' },
        { 
          text: 'শুরু', 
          onPress: () => {
            navigation.navigate('QuestionBank', { 
              examType: course.type,
              topicName: quiz.title,
              examName: quiz.title
            });
          }
        }
      ]
    );
  };

  const handleWatchVideo = (video) => {
    if (video.isLocked) {
      Alert.alert('লক করা আছে', 'পূর্ববর্তী লেসন সম্পন্ন করুন');
    } else {
      Alert.alert('ভিডিও চালু', `"${video.title}" শুরু হচ্ছে...`);
    }
  };

  const handleReadText = (text) => {
    if (text.isLocked) {
      Alert.alert('লক করা আছে', 'পূর্ববর্তী বিষয় সম্পন্ন করুন');
    } else {
      Alert.alert('পাঠ্য বিষয়', `"${text.title}" পড়া শুরু করুন`);
    }
  };

  const renderClassItem = (item) => (
    <TouchableOpacity 
      key={item.id} 
      style={[styles.contentItem, item.isCompleted && styles.completedItem]}
      onPress={() => handleWatchVideo(item)}
      activeOpacity={0.7}
    >
      <View style={styles.contentItemLeft}>
        <Text style={styles.contentIcon}>{item.isCompleted ? '✅' : (item.isLocked ? '🔒' : '▶️')}</Text>
        <View>
          <Text style={styles.contentTitle}>{item.title}</Text>
          <Text style={styles.contentDuration}>{item.duration}</Text>
        </View>
      </View>
      {!item.isCompleted && !item.isLocked && (
        <TouchableOpacity 
          style={styles.completeBtn}
          onPress={() => handleMarkComplete(item, 'class')}
        >
          <Text style={styles.completeBtnText}>সম্পন্ন</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderTextItem = (item) => (
    <TouchableOpacity 
      key={item.id} 
      style={styles.contentItem}
      onPress={() => handleReadText(item)}
      activeOpacity={0.7}
    >
      <View style={styles.contentItemLeft}>
        <Text style={styles.contentIcon}>{item.isLocked ? '🔒' : '📖'}</Text>
        <View>
          <Text style={styles.contentTitle}>{item.title}</Text>
          <Text style={styles.contentDuration}>{item.pages} পৃষ্ঠা</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderMCQItem = (item) => (
    <TouchableOpacity 
      key={item.id} 
      style={styles.contentItem}
      onPress={() => handleStartQuiz(item)}
      activeOpacity={0.7}
    >
      <View style={styles.contentItemLeft}>
        <Text style={styles.contentIcon}>{item.isLocked ? '🔒' : '📝'}</Text>
        <View>
          <Text style={styles.contentTitle}>{item.title}</Text>
          <Text style={styles.contentDuration}>{item.questions} প্রশ্ন - {item.time}</Text>
        </View>
      </View>
      <Text style={styles.startQuizText}>শুরু →</Text>
    </TouchableOpacity>
  );

  const renderResourceItem = (item) => (
    <TouchableOpacity 
      key={item.id} 
      style={styles.contentItem}
      activeOpacity={0.7}
    >
      <View style={styles.contentItemLeft}>
        <Text style={styles.contentIcon}>📎</Text>
        <View>
          <Text style={styles.contentTitle}>{item.title}</Text>
          <Text style={styles.contentDuration}>{item.type} - {item.size}</Text>
        </View>
      </View>
      <Text style={styles.downloadText}>ডাউনলোড ↓</Text>
    </TouchableOpacity>
  );

  const renderContent = () => {
    switch(activeTab) {
      case 'classes':
        return courseContent.classes.map(renderClassItem);
      case 'texts':
        return courseContent.texts.map(renderTextItem);
      case 'mcq':
        return courseContent.mcq.map(renderMCQItem);
      case 'resources':
        return courseContent.resources.map(renderResourceItem);
      default:
        return null;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>{course.name}</Text>
          <Text style={styles.headerSubtitle}>{course.type} কোর্স</Text>
        </View>
      </View>

      {/* Course Progress Overview */}
      <View style={styles.progressOverview}>
        <View style={styles.progressCircle}>
          <Text style={styles.progressCircleText}>{course.progress}%</Text>
        </View>
        <View style={styles.progressInfo}>
          <Text style={styles.progressInfoTitle}>কোর্স অগ্রগতি</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${course.progress}%` }]} />
          </View>
          <Text style={styles.progressInfoText}>{course.completedModules}/{course.totalModules} মডিউল সম্পন্ন</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tab, activeTab === 'classes' && styles.activeTab]} onPress={() => setActiveTab('classes')}>
          <Text style={[styles.tabText, activeTab === 'classes' && styles.activeTabText]}>ভিডিও ক্লাস</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'texts' && styles.activeTab]} onPress={() => setActiveTab('texts')}>
          <Text style={[styles.tabText, activeTab === 'texts' && styles.activeTabText]}>পাঠ্য বিষয়</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'mcq' && styles.activeTab]} onPress={() => setActiveTab('mcq')}>
          <Text style={[styles.tabText, activeTab === 'mcq' && styles.activeTabText]}>মডেল টেস্ট</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'resources' && styles.activeTab]} onPress={() => setActiveTab('resources')}>
          <Text style={[styles.tabText, activeTab === 'resources' && styles.activeTabText]}>রিসোর্স</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {renderContent()}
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
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 5,
    marginRight: 15,
  },
  backButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  progressOverview: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
  },
  progressCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  progressCircleText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  progressInfo: {
    flex: 1,
  },
  progressInfoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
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
    backgroundColor: '#4A90E2',
    borderRadius: 4,
  },
  progressInfoText: {
    fontSize: 12,
    color: '#666666',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    borderRadius: 10,
    padding: 5,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#4A90E2',
  },
  tabText: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  contentContainer: {
    padding: 15,
  },
  contentItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  completedItem: {
    backgroundColor: '#E8F5E9',
  },
  contentItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contentIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  contentTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  contentDuration: {
    fontSize: 11,
    color: '#999999',
  },
  completeBtn: {
    backgroundColor: '#50C878',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  startQuizText: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 12,
  },
  downloadText: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 12,
  },
  footerSpacing: {
    height: 20,
  },
});