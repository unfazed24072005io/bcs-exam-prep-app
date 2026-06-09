import React, { useState, useEffect } from 'react';
import { db } from '../App';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';

export default function ExamsManagement({ onSelectExam }) {
  const [exams, setExams] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [selectedExamForQuestions, setSelectedExamForQuestions] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', type: 'BCS', date: '', questions: 0, time: 60, marks: 100, 
    status: 'upcoming', passingMarks: 40, negativeMarking: 0, 
    section: '', description: '', instructions: ''
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => { fetchExams(); fetchQuestions(); }, []);

  const fetchExams = async () => {
    try {
      const snap = await getDocs(collection(db, 'exams'));
      setExams(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const fetchQuestions = async () => {
    try {
      const snap = await getDocs(collection(db, 'questions'));
      setQuestions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) { console.error('Error:', error); }
  };

  const handleSave = async () => {
    try {
      if (editingExam) {
        await updateDoc(doc(db, 'exams', editingExam.id), formData);
      } else {
        await addDoc(collection(db, 'exams'), formData);
      }
      setShowModal(false);
      setEditingExam(null);
      setFormData({ name: '', type: 'BCS', date: '', questions: 0, time: 60, marks: 100, status: 'upcoming', passingMarks: 40, negativeMarking: 0, section: '', description: '', instructions: '' });
      fetchExams();
    } catch (error) { alert('Error: ' + error.message); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this exam? All associated questions will be lost.')) {
      const q = query(collection(db, 'questions'), where('examId', '==', id));
      const questionsSnap = await getDocs(q);
      questionsSnap.forEach(async (qDoc) => {
        await deleteDoc(doc(db, 'questions', qDoc.id));
      });
      await deleteDoc(doc(db, 'exams', id));
      fetchExams();
    }
  };

  const handleManageQuestions = (exam) => {
    setSelectedExamForQuestions(exam);
    setShowQuestionModal(true);
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || exam.type === filterType;
    return matchesSearch && matchesType;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'live': return { bg: '#e8f5e9', color: '#2e7d32' };
      case 'completed': return { bg: '#e3f2fd', color: '#1565c0' };
      default: return { bg: '#fff3e0', color: '#e65100' };
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '8px' }}>Exams Management</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>Create, manage and organize all examinations</p>
      </div>

      {/* Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#f0f7ff', borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4A90E2' }}>{exams.length}</div>
          <div style={{ fontSize: '13px', color: '#666' }}>Total Exams</div>
        </div>
        <div style={{ background: '#e8f5e9', borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#50C878' }}>{exams.filter(e => e.status === 'live').length}</div>
          <div style={{ fontSize: '13px', color: '#666' }}>Live Exams</div>
        </div>
        <div style={{ background: '#fff3e0', borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FF9800' }}>{exams.filter(e => e.status === 'upcoming').length}</div>
          <div style={{ fontSize: '13px', color: '#666' }}>Upcoming Exams</div>
        </div>
        <div style={{ background: '#f3e5f5', borderRadius: '12px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#9B59B6' }}>{exams.reduce((sum, e) => sum + (e.questions || 0), 0)}</div>
          <div style={{ fontSize: '13px', color: '#666' }}>Total Questions</div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search exams by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 3, padding: '14px 18px', fontSize: '15px', border: '1px solid #ddd', borderRadius: '8px' }}
        />
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value)} 
          style={{ flex: 1, padding: '14px 12px', fontSize: '13px', border: '1px solid #ddd', borderRadius: '8px' }}
        >
          <option value="all">All Types</option>
          <option value="BCS">BCS</option>
          <option value="Bank">Bank</option>
          <option value="Primary">Primary</option>
        </select>
        <button 
          className="btn-primary" 
          onClick={() => { setEditingExam(null); setFormData({ name: '', type: 'BCS', date: '', questions: 0, time: 60, marks: 100, status: 'upcoming', passingMarks: 40, negativeMarking: 0, section: '', description: '', instructions: '' }); setShowModal(true); }}
          style={{ padding: '12px 24px', fontSize: '14px', whiteSpace: 'nowrap' }}
        >
          Add New Exam
        </button>
      </div>

      {/* Exams Table */}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
              <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Exam Name</th>
              <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Type</th>
              <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Date</th>
              <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Questions</th>
              <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Time</th>
              <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Marks</th>
              <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Pass %</th>
              <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredExams.map(exam => {
              const statusStyle = getStatusColor(exam.status);
              return (
                <tr key={exam.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '16px' }}><strong>{exam.name}</strong></td>
                  <td style={{ padding: '16px' }}><span style={{ background: '#e3f2fd', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>{exam.type}</span></td>
                  <td style={{ padding: '16px', color: '#666' }}>{exam.date}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>{exam.questions || 0}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>{exam.time} min</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>{exam.marks}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>{exam.passingMarks || 40}%</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                      {exam.status === 'live' ? 'Live' : exam.status === 'completed' ? 'Completed' : 'Upcoming'}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button style={{ padding: '6px 12px', background: '#4A90E2', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }} onClick={() => handleManageQuestions(exam)}>Questions</button>
                      <button style={{ padding: '6px 12px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }} onClick={() => { setEditingExam(exam); setFormData(exam); setShowModal(true); }}>Edit</button>
                      <button style={{ padding: '6px 12px', background: '#FF6B6B', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }} onClick={() => handleDelete(exam.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Exam Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>{editingExam ? 'Edit Exam' : 'Create New Exam'}</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div><label>Exam Name</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
              <div><label>Exam Type</label><select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}><option>BCS</option><option>Bank</option><option>Primary</option></select></div>
              <div><label>Exam Date</label><input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} /></div>
              <div><label>Total Questions</label><input type="number" value={formData.questions} onChange={e => setFormData({...formData, questions: parseInt(e.target.value)})} /></div>
              <div><label>Time (minutes)</label><input type="number" value={formData.time} onChange={e => setFormData({...formData, time: parseInt(e.target.value)})} /></div>
              <div><label>Total Marks</label><input type="number" value={formData.marks} onChange={e => setFormData({...formData, marks: parseInt(e.target.value)})} /></div>
              <div><label>Passing Marks (%)</label><input type="number" value={formData.passingMarks} onChange={e => setFormData({...formData, passingMarks: parseInt(e.target.value)})} /></div>
              <div><label>Negative Marking</label><input type="number" step="0.25" value={formData.negativeMarking} onChange={e => setFormData({...formData, negativeMarking: parseFloat(e.target.value)})} /></div>
              <div><label>Status</label><select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}><option>upcoming</option><option>live</option><option>completed</option></select></div>
              <div><label>Section/Category</label><input type="text" value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} /></div>
            </div>
            
            <div style={{ marginTop: '16px' }}><label>Description</label><textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} /></div>
            <div style={{ marginTop: '16px' }}><label>Instructions for Students</label><textarea rows="2" value={formData.instructions} onChange={e => setFormData({...formData, instructions: e.target.value})} /></div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button className="btn-primary" onClick={handleSave}>Save Exam</button>
              <button className="btn-secondary" onClick={() => { setShowModal(false); setEditingExam(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Questions Modal */}
      {showQuestionModal && selectedExamForQuestions && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '800px', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>{selectedExamForQuestions.name} - Questions</h2>
              <button className="btn-secondary" onClick={() => setShowQuestionModal(false)}>Close</button>
            </div>
            <button className="btn-primary" style={{ marginBottom: '16px' }} onClick={() => onSelectExam(selectedExamForQuestions)}>Add / Edit Questions</button>
            <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px' }}>
              <p><strong>Exam Settings:</strong> {selectedExamForQuestions.questions} Questions | {selectedExamForQuestions.time} Minutes | {selectedExamForQuestions.marks} Marks</p>
              <p><strong>Passing Marks:</strong> {selectedExamForQuestions.passingMarks || 40}% | <strong>Negative Marking:</strong> {selectedExamForQuestions.negativeMarking || 0}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}