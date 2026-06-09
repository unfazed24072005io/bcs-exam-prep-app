import React, { useState, useEffect } from 'react';
import { db } from '../App';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';

export default function CoursesManagement() {
  const [courses, setCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeContentTab, setActiveContentTab] = useState('classes');
  const [editingCourse, setEditingCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [formData, setFormData] = useState({ 
    name: '', type: 'BCS', code: '', category: 'Government Job',
    duration: '', modules: 0, lectures: 0, totalHours: 0,
    price: 0, discountedPrice: 0, currency: 'BDT', installmentAvailable: false,
    instructor: '', instructorBio: '', instructorEmail: '', instructorImage: '',
    level: 'Beginner', language: 'Bengali', subtitle: '', 
    learningOutcomes: [], prerequisites: [], targetAudience: [],
    syllabus: [],
    thumbnail: '', promoVideo: '', featuredImage: '',
    metaTitle: '', metaDescription: '', metaKeywords: '',
    featured: false, published: false, enrollmentCount: 0, rating: 0, 
    totalReviews: 0, certificateAvailable: true, deadline: '',
    supportEmail: '', supportPhone: '', faqs: []
  });
  const [courseContent, setCourseContent] = useState({
    classes: [],
    materials: [],
    assignments: [],
    quizzes: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCourses(); }, []);

  const fetchCourses = async () => {
    try { 
      const snap = await getDocs(collection(db, 'courses')); 
      setCourses(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))); 
    } catch (error) { console.error('Error:', error); }
    setLoading(false);
  };

  const handleSave = async () => {
    try {
      if (editingCourse) {
        await updateDoc(doc(db, 'courses', editingCourse.id), formData);
        alert('Course updated successfully!');
      } else {
        await addDoc(collection(db, 'courses'), formData);
        alert('Course created successfully!');
      }
      setShowModal(false);
      setEditingCourse(null);
      resetForm();
      fetchCourses();
    } catch (error) { alert('Error: ' + error.message); }
  };

  const resetForm = () => {
    setFormData({ 
      name: '', type: 'BCS', code: '', category: 'Government Job',
      duration: '', modules: 0, lectures: 0, totalHours: 0,
      price: 0, discountedPrice: 0, currency: 'BDT', installmentAvailable: false,
      instructor: '', instructorBio: '', instructorEmail: '', instructorImage: '',
      level: 'Beginner', language: 'Bengali', subtitle: '', 
      learningOutcomes: [], prerequisites: [], targetAudience: [],
      syllabus: [],
      thumbnail: '', promoVideo: '', featuredImage: '',
      metaTitle: '', metaDescription: '', metaKeywords: '',
      featured: false, published: false, enrollmentCount: 0, rating: 0, 
      totalReviews: 0, certificateAvailable: true, deadline: '',
      supportEmail: '', supportPhone: '', faqs: []
    });
    setActiveTab('basic');
  };

  const handleDelete = async (id) => { 
    if (window.confirm('Delete this course? All content will be lost.')) { 
      await deleteDoc(doc(db, 'courses', id)); 
      fetchCourses(); 
    } 
  };

  const handleManageContent = (course) => {
    setSelectedCourse(course);
    setShowContentModal(true);
  };

  const handleArrayInput = (field, value) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData({...formData, [field]: items});
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (course.code || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || course.type === filterType;
    return matchesSearch && matchesType;
  });

  const stats = {
    total: courses.length,
    bcs: courses.filter(c => c.type === 'BCS').length,
    bank: courses.filter(c => c.type === 'Bank').length,
    primary: courses.filter(c => c.type === 'Primary').length,
    totalEnrollments: courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0),
    published: courses.filter(c => c.published).length,
    featured: courses.filter(c => c.featured).length
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading courses...</div>;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '8px' }}>Courses Management</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>Complete CRM-level course management system</p>
      </div>

      {/* Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.total}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Total</div>
        </div>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#50C878' }}>{stats.published}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Published</div>
        </div>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#FF9800' }}>{stats.featured}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Featured</div>
        </div>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#9B59B6' }}>{stats.totalEnrollments}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Enrollments</div>
        </div>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.bcs}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>BCS</div>
        </div>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.bank}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Bank</div>
        </div>
        <div style={{ background: 'white', borderRadius: '10px', padding: '12px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.primary}</div>
          <div style={{ fontSize: '10px', color: '#666' }}>Primary</div>
        </div>
      </div>

      {/* Search and Filter */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center' }}>
        <input type="text" placeholder="Search by course name or code..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ flex: 1, padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} />
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ padding: '12px 16px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}>
          <option value="all">All Types</option>
          <option value="BCS">BCS</option>
          <option value="Bank">Bank</option>
          <option value="Primary">Primary</option>
        </select>
        <button className="btn-primary" onClick={() => { setEditingCourse(null); resetForm(); setShowModal(true); }} style={{ padding: '12px 24px', fontSize: '14px' }}>Create New Course</button>
      </div>

      {/* Courses Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '24px' }}>
        {filteredCourses.map(course => (
          <div key={course.id} style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <div style={{ background: course.featured ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#4A90E2', padding: '20px', color: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>{course.name}</h3>
                  <p style={{ fontSize: '12px', opacity: 0.9 }}>{course.code || 'No Code'} • {course.type}</p>
                </div>
                {course.featured && <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: '20px', fontSize: '10px' }}>Featured</span>}
              </div>
              <p style={{ fontSize: '12px', marginTop: '8px' }}>Instructor: {course.instructor || 'TBD'}</p>
            </div>
            <div style={{ padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
                <div><div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4A90E2' }}>{course.modules}</div><div style={{ fontSize: '10px', color: '#666' }}>Modules</div></div>
                <div><div style={{ fontSize: '18px', fontWeight: 'bold', color: '#50C878' }}>{course.lectures || 0}</div><div style={{ fontSize: '10px', color: '#666' }}>Lectures</div></div>
                <div><div style={{ fontSize: '18px', fontWeight: 'bold', color: '#FF9800' }}>৳{course.price}</div><div style={{ fontSize: '10px', color: '#666' }}>Price</div></div>
                <div><div style={{ fontSize: '18px', fontWeight: 'bold', color: '#9B59B6' }}>{course.enrollmentCount || 0}</div><div style={{ fontSize: '10px', color: '#666' }}>Students</div></div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{ flex: 1, padding: '8px', background: '#4A90E2', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }} onClick={() => handleManageContent(course)}>Manage Content</button>
                <button style={{ flex: 1, padding: '8px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }} onClick={() => { setEditingCourse(course); setFormData(course); setShowModal(true); }}>Edit</button>
                <button style={{ padding: '8px 12px', background: '#FF6B6B', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }} onClick={() => handleDelete(course.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CRM-Level Course Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '1000px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #e0e0e0', paddingBottom: '10px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a1a2e' }}>{editingCourse ? 'Edit Course' : 'Create New Course'}</h2>
              <button className="btn-secondary" onClick={() => { setShowModal(false); setEditingCourse(null); }} style={{ padding: '8px 16px', fontSize: '16px' }}>Close</button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', borderBottom: '2px solid #e0e0e0', marginBottom: '20px', overflowX: 'auto' }}>
              {['basic', 'pricing', 'instructor', 'content', 'media', 'seo', 'settings'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '12px 20px', background: activeTab === tab ? '#4A90E2' : 'transparent', color: activeTab === tab ? 'white' : '#666', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                  {tab === 'basic' ? 'Basic Info' : tab === 'pricing' ? 'Pricing' : tab === 'instructor' ? 'Instructor' : tab === 'content' ? 'Content' : tab === 'media' ? 'Media' : tab === 'seo' ? 'SEO' : 'Settings'}
                </button>
              ))}
            </div>

            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Course Name *</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g., Complete BCS Preparation" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Course Code</label><input type="text" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="e.g., BCS-101" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Course Type</label><select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option>BCS</option><option>Bank</option><option>Primary</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Category</label><select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option>Government Job</option><option>Bank Job</option><option>Teacher Recruitment</option><option>Other</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Duration</label><input type="text" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="e.g., 6 months" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Total Hours</label><input type="number" value={formData.totalHours} onChange={e => setFormData({...formData, totalHours: parseInt(e.target.value)})} placeholder="e.g., 120" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Number of Modules</label><input type="number" value={formData.modules} onChange={e => setFormData({...formData, modules: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Total Lectures</label><input type="number" value={formData.lectures} onChange={e => setFormData({...formData, lectures: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Level</label><select value={formData.level} onChange={e => setFormData({...formData, level: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All Levels</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Language</label><select value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option>Bengali</option><option>English</option><option>Bilingual</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Subtitle</label><input type="text" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} placeholder="Short description under title" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Certificate Available</label><select value={formData.certificateAvailable} onChange={e => setFormData({...formData, certificateAvailable: e.target.value === 'true'})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="true">Yes</option><option value="false">No</option></select></div>
                </div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Learning Outcomes (comma separated)</label><textarea rows="3" value={formData.learningOutcomes?.join(', ') || ''} onChange={e => handleArrayInput('learningOutcomes', e.target.value)} placeholder="e.g., Understand BCS syllabus, Master English grammar, Solve math problems" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Prerequisites (comma separated)</label><textarea rows="3" value={formData.prerequisites?.join(', ') || ''} onChange={e => handleArrayInput('prerequisites', e.target.value)} placeholder="e.g., Basic English knowledge, HSC passed" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Target Audience (comma separated)</label><textarea rows="3" value={formData.targetAudience?.join(', ') || ''} onChange={e => handleArrayInput('targetAudience', e.target.value)} placeholder="e.g., BCS aspirants, Job seekers, University students" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Course Syllabus (comma separated)</label><textarea rows="4" value={formData.syllabus?.join(', ') || ''} onChange={e => handleArrayInput('syllabus', e.target.value)} placeholder="e.g., বাংলা সাহিত্য, ইংরেজি গ্রামার, গণিত, সাধারণ জ্ঞান" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              </div>
            )}

            {/* Pricing Tab */}
            {activeTab === 'pricing' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Regular Price (৳)</label><input type="number" value={formData.price} onChange={e => setFormData({...formData, price: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Discounted Price (৳)</label><input type="number" value={formData.discountedPrice} onChange={e => setFormData({...formData, discountedPrice: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Currency</label><select value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option>BDT</option><option>USD</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Installment Available</label><select value={formData.installmentAvailable} onChange={e => setFormData({...formData, installmentAvailable: e.target.value === 'true'})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="true">Yes</option><option value="false">No</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Discount Valid Until</label><input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                </div>
                <div style={{ marginTop: '20px', background: '#f0f7ff', padding: '16px', borderRadius: '8px' }}>
                  <p style={{ fontSize: '14px', color: '#333' }}>Pricing Summary: Regular ৳{formData.price} | Discounted ৳{formData.discountedPrice} | Savings: ৳{formData.price - formData.discountedPrice}</p>
                </div>
              </div>
            )}

            {/* Instructor Tab */}
            {activeTab === 'instructor' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Instructor Name</label><input type="text" value={formData.instructor} onChange={e => setFormData({...formData, instructor: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Instructor Email</label><input type="email" value={formData.instructorEmail} onChange={e => setFormData({...formData, instructorEmail: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Instructor Image URL</label><input type="text" value={formData.instructorImage} onChange={e => setFormData({...formData, instructorImage: e.target.value})} placeholder="https://..." style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Support Email</label><input type="email" value={formData.supportEmail} onChange={e => setFormData({...formData, supportEmail: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Support Phone</label><input type="text" value={formData.supportPhone} onChange={e => setFormData({...formData, supportPhone: e.target.value})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                </div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Instructor Bio</label><textarea rows="4" value={formData.instructorBio} onChange={e => setFormData({...formData, instructorBio: e.target.value})} placeholder="Instructor's qualifications, experience, and expertise..." style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              </div>
            )}

            {/* Media Tab */}
            {activeTab === 'media' && (
              <div>
                <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Thumbnail Image URL</label><input type="text" value={formData.thumbnail} onChange={e => setFormData({...formData, thumbnail: e.target.value})} placeholder="https://..." style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Promo Video URL (YouTube/Vimeo)</label><input type="text" value={formData.promoVideo} onChange={e => setFormData({...formData, promoVideo: e.target.value})} placeholder="https://www.youtube.com/..." style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Featured Image</label><input type="text" value={formData.featuredImage} onChange={e => setFormData({...formData, featuredImage: e.target.value})} placeholder="https://..." style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              </div>
            )}

            {/* SEO Tab */}
            {activeTab === 'seo' && (
              <div>
                <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Meta Title</label><input type="text" value={formData.metaTitle} onChange={e => setFormData({...formData, metaTitle: e.target.value})} placeholder="SEO title (60-70 characters)" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Meta Description</label><textarea rows="3" value={formData.metaDescription} onChange={e => setFormData({...formData, metaDescription: e.target.value})} placeholder="SEO description (150-160 characters)" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                <div style={{ marginTop: '20px' }}><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Meta Keywords</label><input type="text" value={formData.metaKeywords} onChange={e => setFormData({...formData, metaKeywords: e.target.value})} placeholder="comma, separated, keywords" style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Featured Course</label><select value={formData.featured} onChange={e => setFormData({...formData, featured: e.target.value === 'true'})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="true">Yes</option><option value="false">No</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Published Status</label><select value={formData.published} onChange={e => setFormData({...formData, published: e.target.value === 'true'})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="true">Published</option><option value="false">Draft</option></select></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Initial Enrollment Count</label><input type="number" value={formData.enrollmentCount} onChange={e => setFormData({...formData, enrollmentCount: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                  <div><label style={{ fontWeight: '500', fontSize: '14px', display: 'block', marginBottom: '6px' }}>Course Rating (0-5)</label><input type="number" step="0.1" value={formData.rating} onChange={e => setFormData({...formData, rating: parseFloat(e.target.value)})} style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #e0e0e0' }}>
              <button className="btn-primary" onClick={handleSave} style={{ flex: 1, padding: '14px', fontSize: '16px', fontWeight: 'bold' }}>{editingCourse ? 'Update Course' : 'Create Course'}</button>
              <button className="btn-secondary" onClick={() => { setShowModal(false); setEditingCourse(null); resetForm(); }} style={{ padding: '14px 24px', fontSize: '16px' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Course Content Management Modal */}
      {showContentModal && selectedCourse && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '900px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 'bold' }}>{selectedCourse.name} - Course Content</h2>
              <button className="btn-secondary" onClick={() => setShowContentModal(false)} style={{ padding: '8px 16px' }}>Close</button>
            </div>
            
            <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e0e0e0', marginBottom: '20px' }}>
              {['classes', 'materials', 'assignments', 'quizzes'].map(tab => (
                <button key={tab} onClick={() => setActiveContentTab(tab)} style={{ padding: '12px 24px', background: activeContentTab === tab ? '#4A90E2' : 'transparent', color: activeContentTab === tab ? 'white' : '#666', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', fontSize: '14px' }}>
                  {tab === 'classes' ? 'Video Classes' : tab === 'materials' ? 'Study Materials' : tab === 'assignments' ? 'Assignments' : 'Quizzes'}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <button className="btn-primary" onClick={() => alert('Add content feature - Connect to Firebase storage')} style={{ padding: '12px 24px', fontSize: '14px' }}>Add New {activeContentTab === 'classes' ? 'Video Class' : activeContentTab === 'materials' ? 'Study Material' : activeContentTab === 'assignments' ? 'Assignment' : 'Quiz'}</button>
            </div>

            <div style={{ textAlign: 'center', padding: '60px', color: '#999', fontSize: '14px' }}>
              Content management coming soon. Connect to Firebase Storage for file uploads.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}