import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../App';

export default function ProfileScreen({ navigation }) {
  const [userProfile, setUserProfile] = useState({
    name: 'মোহাম্মদ রহমান',
    email: 'rahman@example.com',
    memberSince: 'জানুয়ারি ২০২৩',
    totalExams: 24,
    totalScore: 1875,
    averagePercentage: 78,
    rank: 125
  });
  
  const [recentResults, setRecentResults] = useState([]);
  const [achievements, setAchievements] = useState([
    { id: 1, title: 'সপ্তাহের সেরা', description: '৫ সপ্তাহ ধরে টপ পারফর্মার', unlocked: true },
    { id: 2, title: 'দ্রুততম সমাধান', description: '৩০ মিনিটে ৫০টি প্রশ্ন সমাধান', unlocked: true },
    { id: 3, title: 'নিয়মিত শিক্ষার্থী', description: '৩০ দিন ধরে নিয়মিত টেস্ট', unlocked: false },
    { id: 4, title: 'বিশেষজ্ঞ', description: '১০০% সঠিক উত্তর কোনো এক বিষয়ে', unlocked: false },
  ]);

  useEffect(() => {
    fetchUserResults();
  }, []);

  const fetchUserResults = async () => {
    try {
      const resultsSnapshot = await getDocs(collection(db, 'results'));
      const resultsData = resultsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentResults(resultsData.slice(0, 3));
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  // Web-compatible alert function
  const showAlert = (title, message, onConfirm = null) => {
    if (Platform.OS === 'web') {
      if (onConfirm) {
        const result = window.confirm(`${title}\n\n${message}`);
        if (result && onConfirm) onConfirm();
      } else {
        window.alert(`${title}\n\n${message}`);
      }
    } else {
      Alert.alert(
        title,
        message,
        onConfirm ? [
          { text: 'না', style: 'cancel' },
          { text: 'হ্যাঁ', onPress: onConfirm }
        ] : [{ text: 'OK' }]
      );
    }
  };

  // Handle edit profile
  const handleEditProfile = () => {
    console.log('Edit Profile pressed');
    showAlert(
      'ব্যক্তিগত তথ্য সম্পাদনা',
      'এই ফিচারটি শীঘ্রই আসছে।'
    );
  };

  // Handle change password
  const handleChangePassword = () => {
    console.log('Change Password pressed');
    showAlert(
      'পাসওয়ার্ড পরিবর্তন',
      'এই ফিচারটি শীঘ্রই আসছে।'
    );
  };

  // Handle notifications
  const handleNotifications = () => {
    console.log('Notifications pressed');
    showAlert(
      'নোটিফিকেশন সেটিংস',
      'এই ফিচারটি শীঘ্রই আসছে।'
    );
  };

  // Handle support
  const handleSupport = () => {
    console.log('Support pressed');
    showAlert(
      'সাপোর্ট ও হেল্প',
      'আমাদের সাথে যোগাযোগ করুন: support@examapp.com\nফোন: +880 1234 567890'
    );
  };

  // Handle logout
  const handleLogout = () => {
    console.log('Logout pressed');
    showAlert(
      'লগআউট',
      'আপনি কি লগআউট করতে চান?',
      () => {
        navigation.navigate('HomeMain');
      }
    );
  };

  // Handle result press - navigate to Results screen
  const handleResultPress = (item) => {
    console.log('Result pressed:', item.examName);
    navigation.navigate('Results');
  };

  // Handle achievement press
  const handleAchievementPress = (achievement) => {
    console.log('Achievement pressed:', achievement.title);
    if (achievement.unlocked) {
      showAlert(
        achievement.title,
        achievement.description
      );
    } else {
      showAlert(
        'লক করা আছে',
        `"${achievement.title}" আনলক করতে নিয়মিত প্র্যাকটিস করুন।`
      );
    }
  };

  // Handle view all results
  const handleViewAllResults = () => {
    console.log('View All Results pressed');
    navigation.navigate('Results');
  };

  const renderResultItem = (item, index) => (
    <TouchableOpacity 
      key={index} 
      style={styles.resultCard}
      onPress={() => handleResultPress(item)}
      activeOpacity={0.7}
    >
      <Text style={styles.resultExamName}>{item.examName}</Text>
      <Text style={styles.resultExamDate}>{item.date}</Text>
      <View style={styles.resultDetails}>
        <View style={styles.resultDetailBox}>
          <Text style={styles.resultDetailLabel}>প্রাপ্ত নম্বর</Text>
          <Text style={styles.resultDetailValue}>{item.marksObtained}/{item.totalMarks}</Text>
        </View>
        <View style={styles.resultDetailBox}>
          <Text style={styles.resultDetailLabel}>পার্সেন্টেজ</Text>
          <Text style={styles.resultDetailValue}>{item.percentage}%</Text>
        </View>
        <View style={styles.resultDetailBox}>
          <Text style={styles.resultDetailLabel}>র‌্যাঙ্ক</Text>
          <Text style={styles.resultDetailValue}>#{item.rank}</Text>
        </View>
      </View>
      <View style={[styles.resultStatusBadge, item.status === 'Passed' ? styles.passedBadge : styles.failedBadge]}>
        <Text style={styles.resultStatusText}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderAchievement = (achievement) => (
    <TouchableOpacity 
      key={achievement.id} 
      style={[styles.achievementCard, achievement.unlocked && styles.achievementUnlocked]}
      onPress={() => handleAchievementPress(achievement)}
      activeOpacity={0.7}
    >
      <View style={styles.achievementIcon}>
        <Text style={styles.achievementIconText}>{achievement.unlocked ? '★' : '☆'}</Text>
      </View>
      <View style={styles.achievementInfo}>
        <Text style={styles.achievementTitle}>{achievement.title}</Text>
        <Text style={styles.achievementDesc}>{achievement.description}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>প্রোফাইল</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Profile Info Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userProfile.name.charAt(0)}</Text>
          </View>
        </View>
        <Text style={styles.userName}>{userProfile.name}</Text>
        <Text style={styles.userEmail}>{userProfile.email}</Text>
        <Text style={styles.memberSince}>সদস্যতা: {userProfile.memberSince}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userProfile.totalExams}</Text>
            <Text style={styles.statLabel}>পরীক্ষা</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userProfile.totalScore}</Text>
            <Text style={styles.statLabel}>মোট নম্বর</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userProfile.averagePercentage}%</Text>
            <Text style={styles.statLabel}>গড় স্কোর</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>#{userProfile.rank}</Text>
            <Text style={styles.statLabel}>র‌্যাঙ্ক</Text>
          </View>
        </View>
      </View>

      {/* Performance Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>পারফরম্যান্স ওভারভিউ</Text>
        <View style={styles.performanceCard}>
          <View style={styles.performanceBar}>
            <View style={[styles.performanceFill, { width: `${userProfile.averagePercentage}%` }]} />
          </View>
          <View style={styles.performanceLabels}>
            <Text style={styles.performanceLabel}>দুর্বল</Text>
            <Text style={styles.performanceLabel}>গড়</Text>
            <Text style={styles.performanceLabel}>ভালো</Text>
            <Text style={styles.performanceLabel}>চমৎকার</Text>
          </View>
        </View>
      </View>

      {/* Recent Results */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>সর্বশেষ ফলাফল</Text>
          <TouchableOpacity onPress={handleViewAllResults}>
            <Text style={styles.seeAllText}>সব দেখুন</Text>
          </TouchableOpacity>
        </View>
        {recentResults.length > 0 ? (
          recentResults.map((item, index) => renderResultItem(item, index))
        ) : (
          <Text style={styles.noDataText}>কোনো ফলাফল নেই</Text>
        )}
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>অর্জনসমূহ</Text>
        {achievements.map(renderAchievement)}
      </View>

      {/* Account Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>অ্যাকাউন্ট সেটিংস</Text>
        <TouchableOpacity 
          style={styles.settingItem}
          onPress={handleEditProfile}
          activeOpacity={0.7}
        >
          <Text style={styles.settingText}>ব্যক্তিগত তথ্য সম্পাদনা করুন</Text>
          <Text style={styles.settingArrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingItem}
          onPress={handleChangePassword}
          activeOpacity={0.7}
        >
          <Text style={styles.settingText}>পাসওয়ার্ড পরিবর্তন করুন</Text>
          <Text style={styles.settingArrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingItem}
          onPress={handleNotifications}
          activeOpacity={0.7}
        >
          <Text style={styles.settingText}>নোটিফিকেশন সেটিংস</Text>
          <Text style={styles.settingArrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingItem}
          onPress={handleSupport}
          activeOpacity={0.7}
        >
          <Text style={styles.settingText}>সাপোর্ট ও হেল্প</Text>
          <Text style={styles.settingArrow}>→</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.7}
      >
        <Text style={styles.logoutButtonText}>লগআউট</Text>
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
  profileCard: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 15,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 5,
  },
  memberSince: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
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
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  seeAllText: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
  },
  performanceCard: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 8,
  },
  performanceBar: {
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  performanceFill: {
    height: 10,
    backgroundColor: '#4A90E2',
    borderRadius: 5,
  },
  performanceLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  performanceLabel: {
    fontSize: 10,
    color: '#999999',
  },
  resultCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
  },
  resultExamName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  resultExamDate: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 12,
  },
  resultDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  resultDetailBox: {
    flex: 1,
    alignItems: 'center',
  },
  resultDetailLabel: {
    fontSize: 10,
    color: '#999999',
    marginBottom: 3,
  },
  resultDetailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  resultStatusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  passedBadge: {
    backgroundColor: '#E8F5E9',
  },
  failedBadge: {
    backgroundColor: '#FFEBEE',
  },
  resultStatusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  noDataText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    marginBottom: 10,
    opacity: 0.6,
  },
  achievementUnlocked: {
    opacity: 1,
    backgroundColor: '#E8F5E9',
  },
  achievementIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  achievementIconText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 3,
  },
  achievementDesc: {
    fontSize: 11,
    color: '#666666',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  settingText: {
    fontSize: 14,
    color: '#333333',
  },
  settingArrow: {
    fontSize: 16,
    color: '#999999',
  },
  logoutButton: {
    backgroundColor: '#FF6B6B',
    margin: 15,
    marginTop: 0,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footerSpacing: {
    height: 20,
  },
});