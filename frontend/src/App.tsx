import { useState, useEffect, useCallback } from 'react';
import { fetchNotifications, type Student } from './api';
// @ts-ignore - Assuming the package is installed
import { Log } from 'logging-middleware';
import './index.css';

function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [campus, setCampus] = useState('');
  const [domain, setDomain] = useState('');
  const [skills, setSkills] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = { campus, domain, skills };
      const data = await fetchNotifications(filters);
      setStudents(data);
      
      // Log successful fetch
      Log('frontend', 'info', 'page', `Successfully loaded ${data.length} notifications with filters: ${JSON.stringify(filters)}`)
        .catch(console.error);

    } catch (err: any) {
      setError(err.message || 'An unknown error occurred');
      
      // Log error
      Log('frontend', 'error', 'page', `Failed to load notifications: ${err.message}`)
        .catch(console.error);
    } finally {
      setLoading(false);
    }
  }, [campus, domain, skills]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="app-container">
      <header className="header">
        <h1>Campus Hiring Evaluation</h1>
        <p>Frontend Notification Dashboard</p>
      </header>

      <div className="filter-bar glass-panel">
        <div className="filter-group">
          <label htmlFor="campus">Campus</label>
          <input 
            id="campus"
            className="filter-input" 
            placeholder="e.g. Chennai" 
            value={campus} 
            onChange={(e) => setCampus(e.target.value)} 
          />
        </div>
        <div className="filter-group">
          <label htmlFor="domain">Domain</label>
          <input 
            id="domain"
            className="filter-input" 
            placeholder="e.g. Frontend" 
            value={domain} 
            onChange={(e) => setDomain(e.target.value)} 
          />
        </div>
        <div className="filter-group">
          <label htmlFor="skills">Skills</label>
          <input 
            id="skills"
            className="filter-input" 
            placeholder="e.g. React" 
            value={skills} 
            onChange={(e) => setSkills(e.target.value)} 
          />
        </div>
      </div>

      <main>
        {loading && <div className="loading-state">Loading student records...</div>}
        
        {error && (
          <div className="error-state glass-panel">
            <p>{error}</p>
            <button className="btn-primary" onClick={loadData} style={{marginTop: '1rem'}}>Retry</button>
          </div>
        )}

        {!loading && !error && students.length === 0 && (
          <div className="empty-state glass-panel">
            <p>No student records found matching your filters.</p>
          </div>
        )}

        {!loading && !error && students.length > 0 && (
          <div className="student-grid">
            {students.map((student, index) => (
              <div 
                key={`${student.rollNo}-${index}`} 
                className="student-card glass-panel"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="student-header">
                  <h3 className="student-name">{student.name}</h3>
                  <a href={`mailto:${student.email}`} className="student-email">{student.email}</a>
                </div>
                
                <div className="student-details">
                  <div className="detail-row">
                    <span className="detail-label">Roll No</span>
                    <span className="detail-value">{student.rollNo}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Campus</span>
                    <span className="detail-value">{student.campus}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Domain</span>
                    <span className="detail-value">{student.domain}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">CGPA</span>
                    <span className="detail-value">{student.cgpa}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Contact</span>
                    <span className="detail-value">{student.contact}</span>
                  </div>
                </div>

                <div className="skills-container">
                  {student.skills?.map(skill => (
                    <span key={skill} className="skill-tag">{skill}</span>
                  ))}
                </div>

                <div className={`status-badge ${student.applied ? 'status-applied' : 'status-not-applied'}`}>
                  {student.applied ? 'Applied' : 'Not Applied'}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
