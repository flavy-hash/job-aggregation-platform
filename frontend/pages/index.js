import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

export default function Home({ initialJobs }) {
  const [jobs, setJobs] = useState(initialJobs || []);
  const [applications, setApplications] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [userProfile, setUserProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    resume: 'john_doe_resume.pdf'
  });
  const [source, setSource] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [companyQuery, setCompanyQuery] = useState('');

  useEffect(() => {
    // Simulate fetching user applications
    const mockApplications = [
      { id: 1, jobId: 2, status: "In Review", date: "2023-06-15", title: "UX Designer", company: "Creative Minds" },
      { id: 2, jobId: 5, status: "Interview", date: "2023-07-01", title: "Product Manager", company: "InnovateTech" },
      { id: 3, jobId: 1, status: "Applied", date: "2023-07-10", title: "Senior Software Engineer", company: "TechCorp Solutions" },
      { id: 4, jobId: 3, status: "Rejected", date: "2023-06-22", title: "UX/UI Designer", company: "Creative Studios" }
    ];
    
    setApplications(mockApplications);
  }, []);

  const handleExternalApply = (job) => {
    alert(`Redirecting to ${job.source_name} to complete your application. After applying there, your application status will update here within 24 hours.`);
    
    // Simulate adding application after redirect
    setTimeout(() => {
      const newApplication = {
        id: applications.length + 1,
        jobId: job.id,
        status: "Applied",
        date: new Date().toISOString().split('T')[0],
        title: job.title,
        company: job.company
      };
      
      setApplications([...applications, newApplication]);
      alert(`Application for ${job.title} at ${job.company} has been tracked!`);
    }, 2000);
  };

  const handleInternalApply = (job) => {
    setSelectedJob(job);
    setShowModal(true);
  };

  const fetchJobsBySource = async (nextSource) => {
    try {
      setLoading(true);
      setError('');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const url = `${apiUrl}/api/jobs?limit=20&source=${encodeURIComponent(nextSource)}`;
      const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
      if (!res.ok) throw new Error(`API status ${res.status}`);
      const data = await res.json();
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
    } catch (e) {
      setError(e.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const onChangeSource = async (e) => {
    const next = e.target.value;
    setSource(next);
    await fetchJobsBySource(next);
  };

  const fetchIndeedCompany = async () => {
    if (!companyQuery.trim()) return;
    try {
      setLoading(true);
      setError('');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/jobs/indeed/company/${encodeURIComponent(companyQuery)}?locality=us&start=1`);
      if (!res.ok) throw new Error(`API status ${res.status}`);
      const data = await res.json();
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      setSource('indeed');
    } catch (e) {
      setError(e.message || 'Failed to load company jobs');
    } finally {
      setLoading(false);
    }
  };

  const submitApplication = (e) => {
    e.preventDefault();
    
    const newApplication = {
      id: applications.length + 1,
      jobId: selectedJob.id,
      status: "Applied",
      date: new Date().toISOString().split('T')[0],
      title: selectedJob.title,
      company: selectedJob.company
    };
    
    setApplications([...applications, newApplication]);
    setShowModal(false);
    alert(`Application for ${selectedJob.title} submitted successfully!`);
  };

  const getApplicationStatus = (jobId) => {
    const application = applications.find(app => app.jobId === jobId);
    return application ? application.status : null;
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'Applied': return 'status-pending';
      case 'In Review': return 'status-review';
      case 'Interview': return 'status-interview';
      case 'Rejected': return 'status-rejected';
      case 'Offer': return 'status-offer';
      default: return 'status-pending';
    }
  };

  return (
    <div>
      <Head>
        <title>JobConnect - Application Platform</title>
        <meta name="description" content="Find jobs from multiple platforms in one place" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </Head>

      <header>
        <div className="container header-content">
          <div className="logo">
            <i className="fas fa-briefcase"></i>
            JobConnect
          </div>
          <nav>
            <ul>
              <li><a href="#">Home</a></li>
              <li><a href="#jobs">Jobs</a></li>
              <li><a href="#applications">Applications</a></li>
              <li><a href="#profile">Profile</a></li>
              </ul>
          </nav>
        </div>
      </header>
      
      <section className="hero">
        <div className="hero-content">
          <h1>Find Your Dream Job in Tanzania</h1>
          <p>Connect with opportunities from Tanzania's official Ajira Portal and discover jobs that match your skills and aspirations.</p>
          <div className="hero-buttons">
            <Link href="/categories" className="btn btn-primary">
              <i className="fas fa-th-large"></i> Browse Categories
            </Link>
            <a href="#jobs" className="btn btn-secondary">
              <i className="fas fa-search"></i> View All Jobs
            </a>
            <a href="https://www.ajira.go.tz" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <i className="fas fa-external-link-alt"></i> Visit Ajira Portal
            </a>
          </div>
        </div>
      </section>
      
      <section className="container">
        <h2 className="section-title">Available Jobs</h2>
        <div style={{display:'flex', gap:'12px', alignItems:'center', marginBottom:'16px', flexWrap:'wrap'}}>
          <div>
            <label style={{marginRight:8}}>Source</label>
            <select value={source} onChange={onChangeSource}>
              <option value="ajira">Ajira</option>
              <option value="linkedin">LinkedIn</option>
              <option value="indeed">Indeed</option>
              <option value="all">All</option>
            </select>
          </div>
          <div style={{display:'flex', gap:8, alignItems:'center'}}>
            <input
              type="text"
              placeholder="Indeed company (e.g., Ubisoft)"
              value={companyQuery}
              onChange={(e) => setCompanyQuery(e.target.value)}
              style={{padding:'8px'}}
            />
            <button className="btn" onClick={fetchIndeedCompany}>Search Company</button>
          </div>
          {loading && <span style={{color:'#0070f3'}}>Loading...</span>}
          {error && <span style={{color:'#d9534f'}}>Error: {error}</span>}
        </div>
        <div className="jobs-grid" id="jobs">
          {jobs.map(job => (
            <div key={job.id} className="job-card">
              <div className="job-header">
                <h3 className="job-title">{job.title}</h3>
                <p className="job-company">{job.company}</p>
                <div className="job-tags">
                  <span className="tag">Full-time</span>
                  <span className="tag">{job.location}</span>
                </div>
              </div>
              <div className="job-body">
                <p>{job.description}</p>
                <div className="job-detail">
                  <i className="fas fa-money-bill-wave"></i>
                  <span>{job.requirements || 'Competitive salary'}</span>
                </div>
              </div>
              <div className="job-footer">
                <span className="external-badge">Apply via {job.source_name}</span>
                <button 
                  className="apply-btn"
                  onClick={() => {
                    const url = job.application_url || (job.source_name?.includes('Ajira') ? 'https://www.ajira.go.tz/login' : 'https://www.linkedin.com/jobs');
                    window.open(url, '_blank');
                  }}
                >
                  <i className="fas fa-external-link-alt"></i>
                  Login to Apply
                </button>
              </div>
              {getApplicationStatus(job.id) && (
                <div style={{padding: '10px 20px', background: '#e9f7ef', color: '#2c3e50', fontSize: '14px'}}>
                  <i className="fas fa-check-circle"></i> Status: <span className={getStatusClass(getApplicationStatus(job.id))}>{getApplicationStatus(job.id)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
      
      <section className="container" id="applications">
        <div className="application-section">
          <h2 className="section-title">Your Applications</h2>
          {applications.length > 0 ? (
            <div className="application-list">
              {applications.map(app => (
                <div key={app.id} className="application-item">
                  <div>
                    <h3>{app.title}</h3>
                    <p>{app.company}</p>
                  </div>
                  <div>
                    <p>Applied on: {app.date}</p>
                  </div>
                  <div>
                    <span className={`app-status ${getStatusClass(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{textAlign: 'center', padding: '20px'}}>You haven't applied to any jobs yet.</p>
          )}
        </div>
      </section>
      
      <section className="container">
        <div className="platform-section">
          <h2 className="section-title">Integrated Job Platforms</h2>
          <p style={{textAlign: 'center', marginBottom: '20px'}}>
            Our platform integrates with these job portals to give you access to more opportunities
          </p>
          <div className="platform-grid">
            <div className="platform-card">
              <i className="fab fa-linkedin platform-icon"></i>
              <h3 className="platform-name">LinkedIn Jobs</h3>
              <p>Apply to jobs on LinkedIn and track your applications here</p>
            </div>
            <div className="platform-card">
              <i className="fas fa-globe platform-icon"></i>
              <h3 className="platform-name">Ajira Portal</h3>
              <p>Tanzania's premier job platform now integrated with our system</p>
            </div>
            <div className="platform-card">
              <i className="fas fa-building platform-icon"></i>
              <h3 className="platform-name">Indeed</h3>
              <p>Access millions of jobs from Indeed and manage applications here</p>
            </div>
            <div className="platform-card">
              <i className="fas fa-door-open platform-icon"></i>
              <h3 className="platform-name">Glassdoor</h3>
              <p>Apply through Glassdoor and see company reviews alongside applications</p>
            </div>
          </div>
        </div>
      </section>
      
      <section className="container" id="profile">
        <div className="platform-section">
          <h2 className="section-title">Your Profile</h2>
          <div style={{maxWidth: '500px', margin: '0 auto'}}>
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={userProfile.name} readOnly />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={userProfile.email} readOnly />
            </div>
            <div className="form-group">
              <label>Resume</label>
              <div style={{display: 'flex', alignItems: 'center'}}>
                <input type="text" value={userProfile.resume} readOnly style={{flex: 1}} />
                <button className="btn" style={{marginLeft: '10px', padding: '10px 15px'}}>Update</button>
              </div>
            </div>
            <button className="btn" style={{width: '100%'}}>Edit Profile</button>
          </div>
        </div>
      </section>
      
      <footer>
        <div className="container footer-content">
          <div className="footer-section">
            <h3>JobConnect</h3>
            <p>Your one-stop platform for job searching and application tracking across multiple job portals.</p>
          </div>
          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul style={{listStyle: 'none'}}>
              <li><a href="#" style={{color: '#ddd', textDecoration: 'none'}}>About Us</a></li>
              <li><a href="#" style={{color: '#ddd', textDecoration: 'none'}}>Contact</a></li>
              <li><a href="#" style={{color: '#ddd', textDecoration: 'none'}}>Privacy Policy</a></li>
              <li><a href="#" style={{color: '#ddd', textDecoration: 'none'}}>Terms of Service</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h3>Contact Us</h3>
            <p><i className="fas fa-envelope"></i> info@jobconnect.example</p>
            <p><i className="fas fa-phone"></i> +255 123 456 789</p>
            <p><i className="fas fa-map-marker-alt"></i> Dar es Salaam, Tanzania</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 JobConnect. All rights reserved.</p>
        </div>
      </footer>
      
      <div className={`modal ${showModal ? 'show' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h2>Apply for {selectedJob?.title}</h2>
            <button className="close-modal" onClick={() => setShowModal(false)}>&times;</button>
          </div>
          <form onSubmit={submitApplication}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" value={userProfile.name} readOnly />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={userProfile.email} readOnly />
            </div>
            <div className="form-group">
              <label>Cover Letter</label>
              <textarea rows="5" placeholder="Why are you interested in this position?"></textarea>
            </div>
            <div className="form-group">
              <label>Resume</label>
              <select>
                <option>{userProfile.resume}</option>
                <option>Upload new resume</option>
              </select>
            </div>
            <button type="submit" className="btn" style={{width: '100%'}}>Submit Application</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps() {
  try {
    console.log('Fetching jobs from Ajira Portal via backend API...');
    
    // Fetch jobs from our backend API which scrapes Ajira Portal
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(`${apiUrl}/api/jobs?limit=20&source=all`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`API responded with status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log(`Successfully fetched ${data.jobs?.length || 0} jobs from Ajira Portal`);
    
    return {
      props: {
        initialJobs: data.jobs || [],
        source: data.source || 'Ajira Portal'
      }
    };
    
  } catch (error) {
    console.error('Error fetching jobs from Ajira Portal:', error.message);
    
    // Return fallback message if API fails
    return {
      props: {
        initialJobs: [
          {
            id: 'error_fallback',
            title: 'Unable to Load Jobs from Ajira Portal',
            company: 'System Message',
            location: 'Tanzania',
            source_name: 'Ajira Portal',
            posted_date: new Date().toISOString().split('T')[0],
            closing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'We are currently experiencing issues connecting to Ajira Portal. Please try refreshing the page or check back later. Our system will automatically retry fetching the latest job opportunities.',
            requirements: 'Please visit https://www.ajira.go.tz directly for current job listings',
            application_url: 'https://www.ajira.go.tz'
          }
        ],
        source: 'Error Fallback'
      }
    };
  }
}