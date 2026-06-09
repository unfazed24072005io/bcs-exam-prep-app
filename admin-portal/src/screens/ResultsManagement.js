import React, { useState, useEffect } from 'react';
import { db } from '../App';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

export default function ResultsManagement() {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    fetchResults(); 
    fetchStudents();
  }, []);

  const fetchResults = async () => {
    try { 
      const snap = await getDocs(collection(db, 'results')); 
      setResults(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))); 
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const fetchStudents = async () => {
    try { 
      const snap = await getDocs(collection(db, 'users')); 
      setStudents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))); 
    } catch (error) { 
      setStudents([
        { id: '1', name: 'Mohammad Rahman', email: 'rahman@example.com', totalExams: 12, averageScore: 78 },
        { id: '2', name: 'Sultana Akter', email: 'sultana@example.com', totalExams: 8, averageScore: 85 },
        { id: '3', name: 'Kazi Hasan', email: 'hasan@example.com', totalExams: 15, averageScore: 72 },
        { id: '4', name: 'Nadia Khan', email: 'nadia@example.com', totalExams: 10, averageScore: 88 },
        { id: '5', name: 'Tanvir Ahmed', email: 'tanvir@example.com', totalExams: 6, averageScore: 65 }
      ]);
    }
  };

  const handleDelete = async (id) => { 
    if (window.confirm('Delete this result? This action cannot be undone.')) { 
      await deleteDoc(doc(db, 'results', id)); 
      fetchResults(); 
    } 
  };

  const handleDeleteAllForStudent = async (studentName) => {
    if (window.confirm(`Delete ALL results for ${studentName}? This action cannot be undone.`)) {
      const studentResults = results.filter(r => r.studentName === studentName);
      for (const result of studentResults) {
        await deleteDoc(doc(db, 'results', result.id));
      }
      fetchResults();
    }
  };

  const filteredResults = results.filter(result => {
    const matchesStudent = selectedStudent === 'all' || result.studentName === selectedStudent;
    const matchesCourse = selectedCourse === 'all' || result.examName?.toLowerCase().includes(selectedCourse.toLowerCase());
    const matchesSearch = result.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          result.examName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStudent && matchesCourse && matchesSearch;
  });

  const studentStats = students.map(student => {
    const studentResults = results.filter(r => r.studentName === student.name);
    const totalMarks = studentResults.reduce((sum, r) => sum + (r.marksObtained || 0), 0);
    const totalPossible = studentResults.reduce((sum, r) => sum + (r.totalMarks || 0), 0);
    const avgPercentage = totalPossible > 0 ? (totalMarks / totalPossible) * 100 : 0;
    const passedCount = studentResults.filter(r => r.status === 'Passed').length;
    
    return {
      ...student,
      examCount: studentResults.length,
      totalMarks: totalMarks,
      avgPercentage: avgPercentage,
      passedCount: passedCount,
      passRate: studentResults.length > 0 ? (passedCount / studentResults.length) * 100 : 0
    };
  });

  const overallStats = {
    totalResults: results.length,
    totalStudents: students.length,
    totalPassed: results.filter(r => r.status === 'Passed').length,
    overallAvgPercentage: results.reduce((sum, r) => sum + (r.percentage || 0), 0) / (results.length || 1),
    topPerformer: studentStats.sort((a, b) => b.avgPercentage - a.avgPercentage)[0],
    bestExam: results.sort((a, b) => b.percentage - a.percentage)[0]
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading results...</div>;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '8px' }}>Results Management</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>Student performance analytics and result tracking</p>
      </div>

      {/* Overall Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4A90E2' }}>{overallStats.totalResults}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Results</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#50C878' }}>{overallStats.totalStudents}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Students</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF9800' }}>{overallStats.totalPassed}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Passed</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#9B59B6' }}>{overallStats.overallAvgPercentage.toFixed(1)}%</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Average Score</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#4A90E2' }}>{overallStats.topPerformer?.name || 'N/A'}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Top Performer</div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input 
          type="text" 
          placeholder="Search by student name or exam..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
          style={{ flex: 2, padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} 
        />
        <select 
          value={selectedStudent} 
          onChange={(e) => setSelectedStudent(e.target.value)} 
          style={{ flex: 1, padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
        >
          <option value="all">All Students</option>
          {studentStats.map(student => (
            <option key={student.id} value={student.name}>{student.name} ({student.examCount} exams)</option>
          ))}
        </select>
        <select 
          value={selectedCourse} 
          onChange={(e) => setSelectedCourse(e.target.value)} 
          style={{ flex: 1, padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
        >
          <option value="all">All Exams</option>
          <option value="BCS">BCS</option>
          <option value="Bank">Bank</option>
          <option value="Primary">Primary</option>
        </select>
      </div>

      {/* Student Performance Table */}
      {selectedStudent === 'all' && (
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '16px' }}>Student Performance Overview</h2>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>Student Name</th>
                  <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Exams Taken</th>
                  <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Passed</th>
                  <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Pass Rate</th>
                  <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Total Marks</th>
                  <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Average Score</th>
                  <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {studentStats.map(student => (
                  <tr key={student.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '14px', fontSize: '14px' }}>
                      <strong>{student.name}</strong>
                      <div style={{ fontSize: '11px', color: '#999' }}>{student.email}</div>
                    </td>
                    <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px' }}>{student.examCount}</td>
                    <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px' }}>{student.passedCount}</td>
                    <td style={{ padding: '14px', textAlign: 'center' }}>
                      <span style={{ 
                        background: student.passRate >= 70 ? '#e8f5e9' : student.passRate >= 50 ? '#fff3e0' : '#ffebee',
                        color: student.passRate >= 70 ? '#2e7d32' : student.passRate >= 50 ? '#e65100' : '#c62828',
                        padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'
                      }}>
                        {student.passRate.toFixed(1)}%
                      </span>
                    </td>
                    <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px' }}>{student.totalMarks}</td>
                    <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px', fontWeight: 'bold', color: '#4A90E2' }}>
                      {student.avgPercentage.toFixed(1)}%
                    </td>
                    <td style={{ padding: '14px', textAlign: 'center' }}>
                      <button 
                        style={{ padding: '6px 12px', background: '#4A90E2', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}
                        onClick={() => setSelectedStudent(student.name)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Individual Results Table */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1a2e' }}>
            {selectedStudent !== 'all' ? `${selectedStudent} - Exam Results` : 'All Exam Results'}
          </h2>
          {selectedStudent !== 'all' && (
            <button 
              className="btn-danger" 
              onClick={() => handleDeleteAllForStudent(selectedStudent)}
              style={{ padding: '8px 16px', fontSize: '12px', background: '#FF6B6B', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
              Delete All for {selectedStudent}
            </button>
          )}
        </div>

        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>Student Name</th>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>Exam Name</th>
                <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Date</th>
                <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Marks</th>
                <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Percentage</th>
                <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Rank</th>
                <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '14px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map(result => (
                <tr key={result.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '14px', fontSize: '14px' }}>
                    <strong>{result.studentName || 'Anonymous'}</strong>
                  </td>
                  <td style={{ padding: '14px', fontSize: '14px' }}>{result.examName}</td>
                  <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px' }}>{result.date}</td>
                  <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px' }}>{result.marksObtained}/{result.totalMarks}</td>
                  <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px', fontWeight: 'bold', color: '#4A90E2' }}>
                    {result.percentage}%
                  </td>
                  <td style={{ padding: '14px', textAlign: 'center', fontSize: '14px' }}>#{result.rank}</td>
                  <td style={{ padding: '14px', textAlign: 'center' }}>
                    <span style={{ 
                      background: result.status === 'Passed' ? '#e8f5e9' : '#ffebee', 
                      padding: '4px 12px', 
                      borderRadius: '20px', 
                      fontSize: '12px',
                      color: result.status === 'Passed' ? '#2e7d32' : '#c62828',
                      fontWeight: 'bold'
                    }}>
                      {result.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px', textAlign: 'center' }}>
                    <button 
                      className="btn-danger" 
                      style={{ padding: '6px 12px', fontSize: '11px', background: '#FF6B6B', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }} 
                      onClick={() => handleDelete(result.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredResults.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px', color: '#999', fontSize: '14px' }}>
              No results found for the selected filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}