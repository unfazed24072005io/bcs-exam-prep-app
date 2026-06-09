import React, { useState, useEffect } from 'react';
import { db } from '../App';
import { collection, getDocs } from 'firebase/firestore';

export default function Dashboard() {
  const [stats, setStats] = useState({
    exams: 0, courses: 0, questions: 0, results: 0,
    totalStudents: 2847, activeUsers: 1234, completionRate: 78, avgScore: 72.5
  });
  const [recentExams, setRecentExams] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [subjectBreakdown, setSubjectBreakdown] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const examsSnap = await getDocs(collection(db, 'exams'));
      const coursesSnap = await getDocs(collection(db, 'courses'));
      const questionsSnap = await getDocs(collection(db, 'questions'));
      const resultsSnap = await getDocs(collection(db, 'results'));
      
      setStats(prev => ({
        ...prev,
        exams: examsSnap.size,
        courses: coursesSnap.size,
        questions: questionsSnap.size,
        results: resultsSnap.size
      }));
      
      setRecentExams(examsSnap.docs.slice(0, 5).map(doc => ({ id: doc.id, ...doc.data() })));
      
      setTopPerformers([
        { name: 'Md. Rahman', exam: 'BCS Preliminary', score: 92, rank: 1 },
        { name: 'Sultana Akter', exam: 'Bank Job', score: 88, rank: 2 },
        { name: 'Kazi Hasan', exam: 'BCS Preliminary', score: 85, rank: 3 },
        { name: 'Nadia Khan', exam: 'Primary Teacher', score: 84, rank: 4 },
        { name: 'Tanvir Ahmed', exam: 'Bank Job', score: 82, rank: 5 }
      ]);
      
      setSubjectBreakdown([
        { subject: 'Bangla', avgScore: 78, totalQ: 500 },
        { subject: 'English', avgScore: 72, totalQ: 450 },
        { subject: 'Mathematics', avgScore: 68, totalQ: 600 },
        { subject: 'General Knowledge', avgScore: 75, totalQ: 800 },
        { subject: 'Bangladesh Affairs', avgScore: 81, totalQ: 400 }
      ]);
      
      setMonthlyStats([
        { month: 'Jan', exams: 12, students: 450 },
        { month: 'Feb', exams: 15, students: 520 },
        { month: 'Mar', exams: 18, students: 610 },
        { month: 'Apr', exams: 22, students: 780 },
        { month: 'May', exams: 25, students: 890 },
        { month: 'Jun', exams: 28, students: 950 }
      ]);
      
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Loading Dashboard...</div>;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '8px' }}>Dashboard Overview</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>Welcome back! Here's what's happening with your exam platform today.</p>
      </div>

      {/* Main KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderTop: '4px solid #4A90E2' }}>
          <div style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>Total Exams</div>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1a1a2e' }}>{stats.exams}</div>
          <div style={{ color: '#4A90E2', fontSize: '12px', marginTop: '8px' }}>↑ 12% from last month</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderTop: '4px solid #50C878' }}>
          <div style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>Active Students</div>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1a1a2e' }}>{stats.activeUsers.toLocaleString()}</div>
          <div style={{ color: '#50C878', fontSize: '12px', marginTop: '8px' }}>↑ 8% from last month</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderTop: '4px solid #FF9800' }}>
          <div style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>Completion Rate</div>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1a1a2e' }}>{stats.completionRate}%</div>
          <div style={{ color: '#FF9800', fontSize: '12px', marginTop: '8px' }}>↑ 5% from last month</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderTop: '4px solid #9B59B6' }}>
          <div style={{ color: '#666', fontSize: '13px', marginBottom: '8px' }}>Average Score</div>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1a1a2e' }}>{stats.avgScore}%</div>
          <div style={{ color: '#9B59B6', fontSize: '12px', marginTop: '8px' }}>↑ 3% from last month</div>
        </div>
      </div>

      {/* Secondary Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.questions}</div>
          <div style={{ color: '#666', fontSize: '13px', marginTop: '5px' }}>Questions Bank</div>
        </div>
        <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#50C878' }}>{stats.courses}</div>
          <div style={{ color: '#666', fontSize: '13px', marginTop: '5px' }}>Active Courses</div>
        </div>
        <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF9800' }}>{stats.results}</div>
          <div style={{ color: '#666', fontSize: '13px', marginTop: '5px' }}>Results Recorded</div>
        </div>
        <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#9B59B6' }}>{stats.totalStudents.toLocaleString()}</div>
          <div style={{ color: '#666', fontSize: '13px', marginTop: '5px' }}>Total Enrollments</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
        
        {/* Recent Exams */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e' }}>Recent Exams</h2>
            <button style={{ color: '#4A90E2', fontSize: '13px', background: 'none', border: 'none', cursor: 'pointer' }}>View All →</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                <th style={{ textAlign: 'left', padding: '12px', color: '#666', fontSize: '13px' }}>Exam Name</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#666', fontSize: '13px' }}>Type</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#666', fontSize: '13px' }}>Date</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#666', fontSize: '13px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentExams.map(exam => (
                <tr key={exam.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '12px', fontSize: '14px' }}><strong>{exam.name}</strong></td>
                  <td style={{ padding: '12px', fontSize: '14px', color: '#666' }}>{exam.type}</td>
                  <td style={{ padding: '12px', fontSize: '14px', color: '#666' }}>{exam.date}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ 
                      background: exam.status === 'live' ? '#e8f5e9' : '#fff3e0', 
                      padding: '4px 12px', 
                      borderRadius: '20px', 
                      fontSize: '12px',
                      color: exam.status === 'live' ? '#2e7d32' : '#e65100'
                    }}>
                      {exam.status === 'live' ? '● Live' : 'Upcoming'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top Performers */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e' }}>Top Performers</h2>
            <span style={{ color: '#999', fontSize: '12px' }}>This Week</span>
          </div>
          {topPerformers.map((performer, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '32px', height: '32px', borderRadius: '50%', background: idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : '#4A90E2',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold'
                }}>{idx + 1}</div>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#1a1a2e' }}>{performer.name}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{performer.exam}</div>
                </div>
              </div>
              <div style={{ fontWeight: 'bold', color: '#4A90E2' }}>{performer.score}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Subject Performance Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '20px' }}>Subject Performance Breakdown</h2>
          {subjectBreakdown.map(subject => (
            <div key={subject.subject} style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '14px', color: '#333' }}>{subject.subject}</span>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#4A90E2' }}>{subject.avgScore}%</span>
              </div>
              <div style={{ height: '8px', background: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${subject.avgScore}%`, height: '100%', background: '#4A90E2', borderRadius: '4px' }}></div>
              </div>
              <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>{subject.totalQ.toLocaleString()} total questions</div>
            </div>
          ))}
        </div>

        {/* Monthly Activity */}
        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '20px' }}>Monthly Activity</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '200px', marginBottom: '20px' }}>
            {monthlyStats.map(stat => (
              <div key={stat.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ 
                  height: `${(stat.exams / 30) * 100}px`, 
                  width: '100%', 
                  background: '#4A90E2', 
                  borderRadius: '4px 4px 0 0',
                  position: 'relative'
                }}>
                  <div style={{ 
                    position: 'absolute', 
                    top: '-20px', 
                    left: '50%', 
                    transform: 'translateX(-50%)',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    color: '#4A90E2'
                  }}>{stat.exams}</div>
                </div>
                <div style={{ fontSize: '11px', color: '#666', marginTop: '8px' }}>{stat.month}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid #e0e0e0' }}>
            <div><span style={{ color: '#4A90E2', fontWeight: 'bold' }}>{monthlyStats.reduce((sum, m) => sum + m.exams, 0)}</span><span style={{ color: '#666', fontSize: '12px' }}> Total Exams</span></div>
            <div><span style={{ color: '#50C878', fontWeight: 'bold' }}>{monthlyStats.reduce((sum, m) => sum + m.students, 0).toLocaleString()}</span><span style={{ color: '#666', fontSize: '12px' }}> Total Students</span></div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '20px' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <button style={{ padding: '16px', background: '#f0f7ff', border: 'none', borderRadius: '12px', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}></div>
            <div style={{ fontWeight: 'bold', color: '#1a1a2e' }}>Add New Exam</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Create a new examination</div>
          </button>
          <button style={{ padding: '16px', background: '#e8f5e9', border: 'none', borderRadius: '12px', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}></div>
            <div style={{ fontWeight: 'bold', color: '#1a1a2e' }}>Create Course</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Add new learning material</div>
          </button>
          <button style={{ padding: '16px', background: '#fff3e0', border: 'none', borderRadius: '12px', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}></div>
            <div style={{ fontWeight: 'bold', color: '#1a1a2e' }}>Add Questions</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Expand question bank</div>
          </button>
          <button style={{ padding: '16px', background: '#f3e5f5', border: 'none', borderRadius: '12px', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}></div>
            <div style={{ fontWeight: 'bold', color: '#1a1a2e' }}>View Reports</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Detailed analytics</div>
          </button>
        </div>
      </div>
    </div>
  );
}