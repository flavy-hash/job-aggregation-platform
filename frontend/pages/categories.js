import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

export default function Categories({ categories }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCategories, setFilteredCategories] = useState(categories || []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = categories.filter(category =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCategories(filtered);
    } else {
      setFilteredCategories(categories);
    }
  }, [searchTerm, categories]);

  return (
    <div>
      <Head>
        <title>Job Categories - Ajira Portal Integration</title>
        <meta name="description" content="Browse job categories from Ajira Portal - Tanzania's official government job portal" />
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
            <Link href="/categories" className="nav-link active">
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
          {/* Page Title */}
          <div className="page-header">
            <h1>JOB CATEGORIES</h1>
            <p>Browse jobs by category from Tanzania's official Ajira Portal</p>
          </div>

          {/* Search Bar */}
          <div className="search-section">
            <div className="search-container">
              <i className="fas fa-search search-icon"></i>
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          {/* Categories Grid */}
          <div className="categories-grid">
            {filteredCategories.map((category) => (
              <Link 
                key={category.id} 
                href={`/category/${category.slug}`}
                className="category-card"
              >
                <div className="category-content">
                  <h3 className="category-name">{category.name}</h3>
                  <div className="category-count">
                    <span className="count-badge">{category.count}</span>
                  </div>
                </div>
                <div className="category-arrow">
                  <i className="fas fa-chevron-right"></i>
                </div>
              </Link>
            ))}
          </div>

          {filteredCategories.length === 0 && (
            <div className="no-results">
              <i className="fas fa-search"></i>
              <h3>No categories found</h3>
              <p>Try adjusting your search terms</p>
            </div>
          )}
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
              <h4>Contact</h4>
              <p>For technical support, visit the official Ajira Portal website.</p>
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

export async function getServerSideProps() {
  try {
    console.log('Fetching job categories from Ajira Portal...');
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(`${apiUrl}/api/jobs/categories`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`API responded with status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log(`Successfully fetched ${data.categories?.length || 0} categories from Ajira Portal`);
    
    return {
      props: {
        categories: data.categories || [],
        source: data.source || 'Ajira Portal'
      }
    };
    
  } catch (error) {
    console.error('Error fetching categories from Ajira Portal:', error.message);
    
    // Return fallback categories if API fails
    return {
      props: {
        categories: [
          { id: 'fallback_1', name: 'Unable to Load Categories', count: 0, slug: 'error' }
        ],
        source: 'Error Fallback'
      }
    };
  }
}
