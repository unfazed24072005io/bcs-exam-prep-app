import React, { useState, useEffect } from 'react';
import { db } from '../App';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';

export default function QuestionsBank() {
  const [questions, setQuestions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({ 
    text: '', options: ['', '', '', ''], correct: 0, marks: 1, 
    examType: 'BCS', topic: '', difficulty: 'Medium', courseId: '', courseName: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    fetchQuestions(); 
    fetchCourses();
  }, []);

  const fetchQuestions = async () => {
    try { 
      const snap = await getDocs(collection(db, 'questions')); 
      setQuestions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))); 
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const fetchCourses = async () => {
    try { 
      const snap = await getDocs(collection(db, 'courses')); 
      setCourses(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))); 
    } catch (error) { console.error('Error:', error); }
  };

  const handleSave = async () => {
    try {
      const selectedCourseData = courses.find(c => c.id === formData.courseId);
      const questionData = {
        ...formData,
        courseName: selectedCourseData?.name || formData.courseName,
        examType: selectedCourseData?.type || formData.examType
      };
      
      if (editingQuestion) {
        await updateDoc(doc(db, 'questions', editingQuestion.id), questionData);
        alert('Question updated successfully!');
      } else {
        await addDoc(collection(db, 'questions'), questionData);
        alert('Question added successfully!');
      }
      setShowModal(false); 
      setEditingQuestion(null); 
      setFormData({ text: '', options: ['', '', '', ''], correct: 0, marks: 1, examType: 'BCS', topic: '', difficulty: 'Medium', courseId: '', courseName: '' });
      fetchQuestions();
    } catch (error) { alert('Error: ' + error.message); }
  };

  const handleDelete = async (id) => { 
    if (window.confirm('Delete this question? This action cannot be undone.')) { 
      await deleteDoc(doc(db, 'questions', id)); 
      fetchQuestions(); 
    } 
  };

  const filteredQuestions = questions.filter(q => {
    const matchesCourse = selectedCourse === 'all' || q.courseId === selectedCourse;
    const matchesSearch = q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (q.topic || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  const stats = {
    total: filteredQuestions.length,
    byCourse: courses.map(course => ({
      name: course.name,
      count: questions.filter(q => q.courseId === course.id).length
    }))
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading questions bank...</div>;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '8px' }}>Questions Bank</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>Manage questions organized by course</p>
      </div>

      {/* Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '10px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Questions</div>
        </div>
        {stats.byCourse.map(course => (
          <div key={course.name} style={{ background: 'white', borderRadius: '10px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#50C878' }}>{course.count}</div>
            <div style={{ fontSize: '11px', color: '#666' }}>{course.name}</div>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Search questions by text or topic..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
          style={{ flex: 2, padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} 
        />
        <select 
          value={selectedCourse} 
          onChange={(e) => setSelectedCourse(e.target.value)} 
          style={{ flex: 1, padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
        >
          <option value="all">All Courses</option>
          {courses.map(course => (
            <option key={course.id} value={course.id}>{course.name}</option>
          ))}
        </select>
        <button 
          className="btn-primary" 
          onClick={() => { 
            setEditingQuestion(null); 
            setFormData({ text: '', options: ['', '', '', ''], correct: 0, marks: 1, examType: 'BCS', topic: '', difficulty: 'Medium', courseId: courses[0]?.id || '', courseName: '' }); 
            setShowModal(true); 
          }} 
          style={{ padding: '12px 24px', fontSize: '14px' }}
        >
          Add New Question
        </button>
      </div>

      {/* Questions Table */}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Question</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Course</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Topic</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Options</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>Answer</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>Marks</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>Difficulty</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredQuestions.map((q, idx) => (
              <tr key={q.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '16px', maxWidth: '350px', fontSize: '14px' }}>
                  <strong>{q.text?.substring(0, 80)}</strong>{q.text?.length > 80 ? '...' : ''}
                </td>
                <td style={{ padding: '16px', fontSize: '14px' }}>
                  <span style={{ background: '#e3f2fd', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' }}>{q.courseName || q.examType}</span>
                </td>
                <td style={{ padding: '16px', fontSize: '14px' }}>{q.topic || '-'}</td>
                <td style={{ padding: '16px', fontSize: '12px' }}>
                  {q.options?.map((opt, i) => (
                    <div key={i} style={{ marginBottom: '2px' }}>{String.fromCharCode(65 + i)}. {opt}</div>
                  ))}
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <span style={{ background: '#e8f5e9', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    {String.fromCharCode(65 + (q.correct || 0))}
                  </span>
                </td>
                <td style={{ padding: '16px', textAlign: 'center', fontSize: '14px' }}>{q.marks || 1}</td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <span style={{ 
                    background: q.difficulty === 'Easy' ? '#e8f5e9' : q.difficulty === 'Medium' ? '#fff3e0' : '#ffebee',
                    color: q.difficulty === 'Easy' ? '#2e7d32' : q.difficulty === 'Medium' ? '#e65100' : '#c62828',
                    padding: '4px 12px', borderRadius: '20px', fontSize: '12px' 
                  }}>
                    {q.difficulty || 'Medium'}
                  </span>
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <button 
                      className="btn-secondary" 
                      style={{ padding: '6px 16px', fontSize: '12px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }} 
                      onClick={() => { setEditingQuestion(q); setFormData(q); setShowModal(true); }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-danger" 
                      style={{ padding: '6px 16px', fontSize: '12px', background: '#FF6B6B', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }} 
                      onClick={() => handleDelete(q.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredQuestions.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', color: '#999', fontSize: '14px' }}>
            No questions found. Select a course and click "Add New Question" to create your first question.
          </div>
        )}
      </div>

      {/* Add/Edit Question Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '800px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #e0e0e0', paddingBottom: '10px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1a1a2e' }}>{editingQuestion ? 'Edit Question' : 'Add New Question'}</h2>
              <button className="btn-secondary" onClick={() => { setShowModal(false); setEditingQuestion(null); }} style={{ padding: '8px 16px' }}>Close</button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Select Course *</label>
              <select 
                value={formData.courseId} 
                onChange={e => {
                  const course = courses.find(c => c.id === e.target.value);
                  setFormData({
                    ...formData, 
                    courseId: e.target.value,
                    courseName: course?.name || '',
                    examType: course?.type || 'BCS'
                  });
                }} 
                style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.name} ({course.type})</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Question Text *</label>
              <textarea 
                rows="4" 
                value={formData.text} 
                onChange={e => setFormData({...formData, text: e.target.value})} 
                placeholder="Enter the question here..."
                style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Topic / Category</label>
                <input 
                  type="text" 
                  value={formData.topic || ''} 
                  onChange={e => setFormData({...formData, topic: e.target.value})} 
                  placeholder="e.g., Algebra, Grammar, History"
                  style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
                />
              </div>
              <div>
                <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Difficulty Level</label>
                <select 
                  value={formData.difficulty} 
                  onChange={e => setFormData({...formData, difficulty: e.target.value})} 
                  style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Options *</label>
              {[0,1,2,3].map(idx => (
                <div key={idx} style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ width: '30px', fontWeight: 'bold', fontSize: '14px' }}>{String.fromCharCode(65 + idx)}.</span>
                  <input 
                    type="text" 
                    value={formData.options?.[idx] || ''} 
                    onChange={e => { 
                      const newOptions = [...(formData.options || ['','','',''])]; 
                      newOptions[idx] = e.target.value; 
                      setFormData({...formData, options: newOptions}); 
                    }} 
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    style={{ flex: 1, padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Correct Answer *</label>
                <select 
                  value={formData.correct} 
                  onChange={e => setFormData({...formData, correct: parseInt(e.target.value)})} 
                  style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
                >
                  <option value="0">Option A</option>
                  <option value="1">Option B</option>
                  <option value="2">Option C</option>
                  <option value="3">Option D</option>
                </select>
              </div>
              <div>
                <label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Marks</label>
                <input 
                  type="number" 
                  value={formData.marks} 
                  onChange={e => setFormData({...formData, marks: parseInt(e.target.value)})} 
                  min="1"
                  style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e0e0e0' }}>
              <button className="btn-primary" onClick={handleSave} style={{ flex: 1, padding: '14px', fontSize: '16px', fontWeight: 'bold' }}>Save Question</button>
              <button className="btn-secondary" onClick={() => { setShowModal(false); setEditingQuestion(null); }} style={{ padding: '14px 24px', fontSize: '16px' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}