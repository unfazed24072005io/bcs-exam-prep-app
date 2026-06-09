import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import Dashboard from './screens/Dashboard';
import ExamsManagement from './screens/ExamsManagement';
import ExamQuestions from './screens/ExamQuestions';
import CoursesManagement from './screens/CoursesManagement';
import QuestionsBank from './screens/QuestionsBank';
import ResultsManagement from './screens/ResultsManagement';

const firebaseConfig = {
  apiKey: "AIzaSyDOFg-2ea7otCKJzqq-RE79MAoXIrd722Y",
  authDomain: "tutorscrm.firebaseapp.com",
  databaseURL: "https://tutorscrm-default-rtdb.firebaseio.com",
  projectId: "tutorscrm",
  storageBucket: "tutorscrm.firebasestorage.app",
  messagingSenderId: "438060630108",
  appId: "1:1aeae4728cae1d6349a699"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

function App() {
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [selectedExam, setSelectedExam] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard'},
    { id: 'exams', name: 'Exams Management'},
    { id: 'courses', name: 'Courses Management'},
    { id: 'questions', name: 'Questions Bank'},
    { id: 'results', name: 'Results Management'}
  ];

  const renderScreen = () => {
    switch(currentScreen) {
      case 'dashboard':
        return <Dashboard />;
      case 'exams':
        return <ExamsManagement onSelectExam={(exam) => { setSelectedExam(exam); setCurrentScreen('examQuestions'); }} />;
      case 'examQuestions':
        return <ExamQuestions exam={selectedExam} onBack={() => setCurrentScreen('exams')} />;
      case 'courses':
        return <CoursesManagement />;
      case 'questions':
        return <QuestionsBank />;
      case 'results':
        return <ResultsManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div>
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: '24px', borderBottom: '1px solid #e0e0e0' }}>
          <h2 style={{ color: '#4A90E2', fontSize: '18px', fontWeight: 'bold' }}>Exam Admin Portal</h2>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>Complete Control Panel</p>
        </div>
        <nav style={{ padding: '16px' }}>
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentScreen(item.id);
                setSelectedExam(null);
              }}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '12px 16px',
                marginBottom: '8px',
                borderRadius: '8px',
                border: 'none',
                background: currentScreen === item.id ? '#4A90E2' : 'transparent',
                color: currentScreen === item.id ? 'white' : '#333',
                cursor: 'pointer',
                fontWeight: currentScreen === item.id ? '600' : '400',
                transition: 'all 0.2s'
              }}
            >
              <span style={{ marginRight: '12px' }}>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {renderScreen()}
      </div>
    </div>
  );
}

export default App;