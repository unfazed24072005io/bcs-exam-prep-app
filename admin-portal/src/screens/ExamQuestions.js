import React, { useState, useEffect } from 'react';
import { db } from '../App';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';

export default function ExamQuestions({ exam, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [formData, setFormData] = useState({ 
    text: '', options: ['', '', '', ''], correct: 0, marks: 1, 
    examType: exam?.type, difficulty: 'Medium', topic: '', explanation: '' 
  });
  const [bulkData, setBulkData] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, easy: 0, medium: 0, hard: 0, totalMarks: 0 });

  useEffect(() => { if (exam) fetchQuestions(); }, [exam]);

  const fetchQuestions = async () => {
    try {
      const q = query(collection(db, 'questions'), where('examType', '==', exam.type));
      const snap = await getDocs(q);
      const questionsData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setQuestions(questionsData);
      
      // Calculate stats
      setStats({
        total: questionsData.length,
        easy: questionsData.filter(q => q.difficulty === 'Easy').length,
        medium: questionsData.filter(q => q.difficulty === 'Medium').length,
        hard: questionsData.filter(q => q.difficulty === 'Hard').length,
        totalMarks: questionsData.reduce((sum, q) => sum + (q.marks || 1), 0)
      });
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const handleSave = async () => {
    try {
      const questionData = { ...formData, examType: exam.type, examName: exam.name };
      if (editingQuestion) {
        await updateDoc(doc(db, 'questions', editingQuestion.id), questionData);
      } else {
        await addDoc(collection(db, 'questions'), questionData);
      }
      setShowModal(false);
      setEditingQuestion(null);
      setFormData({ text: '', options: ['', '', '', ''], correct: 0, marks: 1, examType: exam.type, difficulty: 'Medium', topic: '', explanation: '' });
      fetchQuestions();
    } catch (error) { alert('Error: ' + error.message); }
  };

  const handleBulkImport = async () => {
    try {
      const lines = bulkData.split('\n');
      let imported = 0;
      for (const line of lines) {
        if (line.trim()) {
          const parts = line.split('|');
          if (parts.length >= 6) {
            const questionData = {
              text: parts[0].trim(),
              options: [parts[1].trim(), parts[2].trim(), parts[3].trim(), parts[4].trim()],
              correct: parseInt(parts[5].trim()) - 1,
              marks: parts[6] ? parseInt(parts[6].trim()) : 1,
              difficulty: parts[7] ? parts[7].trim() : 'Medium',
              topic: parts[8] ? parts[8].trim() : '',
              examType: exam.type,
              examName: exam.name
            };
            await addDoc(collection(db, 'questions'), questionData);
            imported++;
          }
        }
      }
      alert(`Successfully imported ${imported} questions!`);
      setShowBulkModal(false);
      setBulkData('');
      fetchQuestions();
    } catch (error) { alert('Error importing: ' + error.message); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this question? This action cannot be undone.')) {
      await deleteDoc(doc(db, 'questions', id));
      fetchQuestions();
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm(`Delete ALL ${questions.length} questions for this exam? This cannot be undone!`)) {
      for (const q of questions) {
        await deleteDoc(doc(db, 'questions', q.id));
      }
      fetchQuestions();
    }
  };

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (q.topic || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = filterDifficulty === 'all' || q.difficulty === filterDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  if (!exam) return <div>No exam selected</div>;
  if (loading) return <div>Loading questions...</div>;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="btn-secondary" onClick={onBack} style={{ padding: '10px 20px' }}>← Back to Exams</button>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e' }}>{exam.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-primary" onClick={() => { setEditingQuestion(null); setFormData({ text: '', options: ['', '', '', ''], correct: 0, marks: 1, examType: exam.type, difficulty: 'Medium', topic: '', explanation: '' }); setShowModal(true); }}>
            + Add Question
          </button>
          <button className="btn-primary" style={{ background: '#9B59B6' }} onClick={() => setShowBulkModal(true)}>
            Bulk Import
          </button>
          {questions.length > 0 && (
            <button className="btn-danger" onClick={handleDeleteAll}>
              Delete All
            </button>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Questions</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#50C878' }}>{stats.totalMarks}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Marks</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.easy}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Easy</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF9800' }}>{stats.medium}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Medium</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FF6B6B' }}>{stats.hard}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Hard</div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search questions by text or topic..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: '10px 16px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px' }}
        />
        <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)} style={{ padding: '10px 16px', border: '1px solid #ddd', borderRadius: '8px' }}>
          <option value="all">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {/* Questions Table */}
      <div className="card" style={{ overflowX: 'auto' }}>
        <div style={{ marginBottom: '16px', padding: '12px', background: '#f0f7ff', borderRadius: '8px' }}>
          <strong>Exam Configuration:</strong> Target: {exam.questions} Questions | Duration: {exam.time} Minutes | Max Marks: {exam.marks}
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
              <th style={{ padding: '12px', textAlign: 'center', width: '50px' }}>#</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Question</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Options</th>
              <th style={{ padding: '12px', textAlign: 'center', width: '80px' }}>Answer</th>
              <th style={{ padding: '12px', textAlign: 'center', width: '70px' }}>Marks</th>
              <th style={{ padding: '12px', textAlign: 'center', width: '90px' }}>Difficulty</th>
              <th style={{ padding: '12px', textAlign: 'center', width: '120px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredQuestions.map((q, idx) => (
              <tr key={q.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '12px', textAlign: 'center' }}>{idx + 1}</td>
                <td style={{ padding: '12px', maxWidth: '350px' }}>
                  <strong>{q.text}</strong>
                  {q.topic && <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Topic: {q.topic}</div>}
                </td>
                <td style={{ padding: '12px', fontSize: '12px' }}>
                  {q.options?.map((opt, i) => (
                    <div key={i} style={{ marginBottom: '2px' }}>{String.fromCharCode(65 + i)}. {opt}</div>
                  ))}
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <span style={{ background: '#e8f5e9', padding: '4px 8px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    {String.fromCharCode(65 + (q.correct || 0))}
                  </span>
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{q.marks || 1}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <span style={{ 
                    background: q.difficulty === 'Easy' ? '#e8f5e9' : q.difficulty === 'Medium' ? '#fff3e0' : '#ffebee',
                    color: q.difficulty === 'Easy' ? '#2e7d32' : q.difficulty === 'Medium' ? '#e65100' : '#c62828',
                    padding: '4px 8px', borderRadius: '20px', fontSize: '11px' 
                  }}>
                    {q.difficulty || 'Medium'}
                  </span>
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                    <button style={{ padding: '4px 10px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }} onClick={() => { setEditingQuestion(q); setFormData(q); setShowModal(true); }}>Edit</button>
                    <button style={{ padding: '4px 10px', background: '#FF6B6B', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }} onClick={() => handleDelete(q.id)}>Delete</button>
                  </div>
                </td>
               </tr>
            ))}
          </tbody>
        </table>
        {filteredQuestions.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            No questions found. Click "Add Question" to create your first question.
          </div>
        )}
      </div>

      {/* Add/Edit Question Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px', maxHeight: '85vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>{editingQuestion ? 'Edit Question' : 'Add New Question'}</h2>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ fontWeight: '500', display: 'block', marginBottom: '5px' }}>Question Text *</label>
              <textarea rows="3" value={formData.text} onChange={e => setFormData({...formData, text: e.target.value})} placeholder="Enter the question here..." style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <div>
                <label>Topic/Category</label>
                <input type="text" value={formData.topic || ''} onChange={e => setFormData({...formData, topic: e.target.value})} placeholder="e.g., Algebra, Grammar, History" />
              </div>
              <div>
                <label>Difficulty Level</label>
                <select value={formData.difficulty} onChange={e => setFormData({...formData, difficulty: e.target.value})}>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ fontWeight: '500', display: 'block', marginBottom: '5px' }}>Options *</label>
              {[0,1,2,3].map(idx => (
                <div key={idx} style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ width: '30px', fontWeight: 'bold' }}>{String.fromCharCode(65 + idx)}.</span>
                  <input 
                    type="text" 
                    value={formData.options?.[idx] || ''} 
                    onChange={e => {
                      const newOptions = [...(formData.options || ['','','',''])];
                      newOptions[idx] = e.target.value;
                      setFormData({...formData, options: newOptions});
                    }} 
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}
                  />
                </div>
              ))}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <div>
                <label>Correct Answer *</label>
                <select value={formData.correct} onChange={e => setFormData({...formData, correct: parseInt(e.target.value)})}>
                  <option value="0">Option A</option>
                  <option value="1">Option B</option>
                  <option value="2">Option C</option>
                  <option value="3">Option D</option>
                </select>
              </div>
              <div>
                <label>Marks</label>
                <input type="number" value={formData.marks} onChange={e => setFormData({...formData, marks: parseInt(e.target.value)})} min="1" />
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <label>Explanation (Optional)</label>
              <textarea rows="2" value={formData.explanation || ''} onChange={e => setFormData({...formData, explanation: e.target.value})} placeholder="Explain why this answer is correct..." style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }} />
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button className="btn-primary" onClick={handleSave}>Save Question</button>
              <button className="btn-secondary" onClick={() => { setShowModal(false); setEditingQuestion(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>Bulk Import Questions</h2>
            <div style={{ marginBottom: '15px' }}>
              <label>Format: Question | Option A | Option B | Option C | Option D | Correct(1-4) | Marks | Difficulty | Topic</label>
              <textarea 
                rows="10" 
                value={bulkData} 
                onChange={e => setBulkData(e.target.value)} 
                placeholder="Example:&#10;What is 2+2? | 3 | 4 | 5 | 6 | 2 | 1 | Easy | Math&#10;Who wrote Hamlet? | Dickens | Shakespeare | Hemingway | Twain | 2 | 2 | Medium | Literature"
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '6px', fontFamily: 'monospace', fontSize: '12px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button className="btn-primary" onClick={handleBulkImport}>Import Questions</button>
              <button className="btn-secondary" onClick={() => { setShowBulkModal(false); setBulkData(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}