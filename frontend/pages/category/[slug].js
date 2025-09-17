import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function CategoryJobs({ jobs, category, categoryName }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  const handleApplyClick = (job) => {
    // Redirect to Ajira Portal for login/apply
    window.open('https://www.ajira.go.tz/login', '_blank');
  };

  const handleViewDetails = (job) => {
    setSelectedJob(job);
    setShowModal(true);
  };

  if (router.isFallback) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Head>
        <title>{categoryName} Jobs - Ajira Portal Integration</title>
        <meta name="description" content={`Browse ${categoryName} jobs from Tanzania's official Ajira Portal`} />
        <link rel="icon" href="/favicon.ico" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
      </Head>

      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="nav-brand">
            <Link href="/">
              <i className="fas fa-briefcase"></i>
              JobConnect
            </Link>
          </div>
          <nav className="nav-menu">
            <Link href="/" className="nav-link">
              <i className="fas fa-home"></i> Home
            </Link>
            <Link href="/categories" className="nav-link">
              <i className="fas fa-th-large"></i> Categories
            </Link>
            <a href="https://www.ajira.go.tz" target="_blank" rel="noopener noreferrer" className="nav-link">
              <i className="fas fa-external-link-alt"></i> Ajira Portal
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          {/* Breadcrumb */}
          <div className="breadcrumb">
            <Link href="/">
              <i className="fas fa-home"></i> HOME
            </Link>
            <span className="separator"></span>
            <Link href="/categories">CATEGORIES</Link>
            <span className="separator"></span>
            <span className="current">{categoryName}</span>
          </div>

          {/* Page Header */}
          <div className="category-header">
            <h1>Vacancies - {categoryName}</h1>
            <div className="filter-info">
              <i className="fas fa-filter"></i>
              Filtered by category: {categoryName}
              <button className="clear-filter" onClick={() => router.push('/categories')}>
                <i className="fas fa-times"></i> Clear Filter
              </button>
            </div>
          </div>

          {/* Jobs Table */}
          <div className="jobs-table-container">
            <div className="table-controls">
              <div className="show-entries">
                Show: 
                <select defaultValue="10">
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
                entries
              </div>
              <div className="search-box">
                Search: 
                <input type="text" placeholder="Search vacancies..." />
              </div>
            </div>

            <table className="jobs-table">
              <thead>
                <tr>
                  <th>S/N</th>
                  <th>ADVERT NAME</th>
                  <th>EMPLOYER NAME</th>
                  <th>CLOSE DATE</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job, index) => (
                  <tr key={job.id}>
                    <td>{index + 1}</td>
                    <td>
                      <div className="job-title-cell">
                        <strong>{job.title}</strong>
                        {job.posts_count && (
                          <div className="posts-count">Number of Posts: {job.posts_count}</div>
                        )}
                      </div>
                    </td>
                    <td>{job.company}</td>
                    <td>{job.closing_date}</td>
                    <td>
                      <button 
                        className="login-to-apply-btn"
                        onClick={() => handleApplyClick(job)}
                      >
                        Login to Apply
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {jobs.length === 0 && (
              <div className="no-jobs">
                <i className="fas fa-briefcase"></i>
                <h3>No jobs available in this category</h3>
                <p>Check back later for new opportunities or browse other categories.</p>
                <Link href="/categories" className="btn btn-primary">
                  Browse Other Categories
                </Link>
              </div>
            )}

            <div className="table-info">
              Showing 1 to {jobs.length} of {jobs.length} entries in {categoryName}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>JobConnect</h3>
              <p>Your gateway to Tanzania's job opportunities through Ajira Portal integration.</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><Link href="/">Home</Link></li>
                <li><Link href="/categories">Categories</Link></li>
                <li><a href="https://www.ajira.go.tz" target="_blank" rel="noopener noreferrer">Ajira Portal</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Apply for Jobs</h4>
              <p>All applications are processed through the official Ajira Portal website.</p>
              <a href="https://www.ajira.go.tz/login" target="_blank" rel="noopener noreferrer" className="ajira-link">
                <i className="fas fa-external-link-alt"></i> Visit Ajira Portal
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 JobConnect. Integrated with Tanzania's Official Ajira Portal.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export async function getServerSideProps({ params }) {
  const { slug } = params;
  
  try {
    console.log(`Fetching jobs for category: ${slug}`);
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(`${apiUrl}/api/jobs/category/${slug}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`API responded with status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log(`Successfully fetched ${data.jobs?.length || 0} jobs for category: ${slug}`);
    
    // Convert slug to readable category name
    const categoryName = slug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return {
      props: {
        jobs: data.jobs || [],
        category: slug,
        categoryName: categoryName,
        source: data.source || 'Ajira Portal'
      }
    };
    
  } catch (error) {
    console.error(`Error fetching jobs for category ${slug}:`, error.message);
    
    // Return fallback data if API fails
    const categoryName = slug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return {
      props: {
        jobs: [
          {
            id: 'error_fallback',
            title: `Unable to Load ${categoryName} Jobs`,
            company: 'System Message',
            location: 'Tanzania',
            source_name: 'Ajira Portal',
            posted_date: new Date().toISOString().split('T')[0],
            closing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: `We are currently experiencing issues loading ${categoryName} jobs from Ajira Portal. Please try again later or visit the official Ajira Portal directly.`,
            requirements: 'Please visit https://www.ajira.go.tz directly for current job listings',
            application_url: 'https://www.ajira.go.tz/login'
          }
        ],
        category: slug,
        categoryName: categoryName,
        source: 'Error Fallback'
      }
    };
  }
}
