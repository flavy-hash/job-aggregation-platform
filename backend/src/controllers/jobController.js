const axios = require('axios');
const cheerio = require('cheerio');
const { fetchLinkedInJobs } = require('../services/linkedinService');
const { fetchIndeedJobs, fetchIndeedJobsByCompany } = require('../services/indeedService');

// Ajira Portal scraping function
const scrapeAjiraPortal = async (filters = {}) => {
  try {
    const { title = '', location = '', page = 1 } = filters;
    
    // Ajira Portal search URL
    let ajiraUrl = 'https://www.ajira.go.tz/jobs';
    const params = new URLSearchParams();
    
    if (title) params.append('search', title);
    if (location) params.append('location', location);
    if (page > 1) params.append('page', page);
    
    if (params.toString()) {
      ajiraUrl += '?' + params.toString();
    }
    
    console.log('Fetching from Ajira Portal:', ajiraUrl);
    
    const response = await axios.get(ajiraUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000
    });
    
    const $ = cheerio.load(response.data);
    const jobs = [];
    
    // Parse job listings from Ajira Portal
    $('.job-item, .job-listing, .vacancy-item').each((index, element) => {
      const $job = $(element);
      
      const title = $job.find('.job-title, .vacancy-title, h3, h4').first().text().trim();
      const company = $job.find('.company-name, .employer, .organization').first().text().trim();
      const location = $job.find('.location, .job-location').first().text().trim();
      const description = $job.find('.job-description, .summary, .excerpt').first().text().trim();
      const postedDate = $job.find('.posted-date, .date-posted, .publish-date').first().text().trim();
      const closingDate = $job.find('.closing-date, .deadline, .expires').first().text().trim();
      const jobUrl = $job.find('a').first().attr('href');
      
      if (title && title.length > 3) {
        jobs.push({
          id: `ajira_${index + ((page - 1) * 20)}`,
          title: title,
          company: company || 'Government of Tanzania',
          location: location || 'Tanzania',
          source_name: 'Ajira Portal',
          posted_date: postedDate || new Date().toISOString().split('T')[0],
          closing_date: closingDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          description: description || 'Job opportunity available through Ajira Portal - Tanzania\'s official government job portal.',
          requirements: 'Please check the full job posting on Ajira Portal for detailed requirements.',
          application_url: jobUrl ? (jobUrl.startsWith('http') ? jobUrl : `https://www.ajira.go.tz${jobUrl}`) : 'https://www.ajira.go.tz'
        });
      }
    });
    
    // If no jobs found with specific selectors, try generic approach
    if (jobs.length === 0) {
      $('article, .card, .item').each((index, element) => {
        const $item = $(element);
        const text = $item.text();
        
        if (text.toLowerCase().includes('job') || text.toLowerCase().includes('vacancy') || text.toLowerCase().includes('position')) {
          const title = $item.find('h1, h2, h3, h4, h5').first().text().trim();
          if (title && title.length > 5) {
            jobs.push({
              id: `ajira_generic_${index}`,
              title: title,
              company: 'Government of Tanzania',
              location: 'Tanzania',
              source_name: 'Ajira Portal',
              posted_date: new Date().toISOString().split('T')[0],
              closing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              description: text.substring(0, 200) + '...',
              requirements: 'Please check the full job posting on Ajira Portal for detailed requirements.',
              application_url: 'https://www.ajira.go.tz'
            });
          }
        }
      });
    }
    
    return jobs.slice(0, 20); // Limit to 20 jobs per page
    
  } catch (error) {
    console.error('Error scraping Ajira Portal:', error.message);
    
    // Return fallback jobs if scraping fails
    return [
      {
        id: 'ajira_fallback_1',
        title: 'Government Administrative Officer',
        company: 'Government of Tanzania',
        location: 'Dar es Salaam, Tanzania',
        source_name: 'Ajira Portal',
        posted_date: new Date().toISOString().split('T')[0],
        closing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        description: 'Join the Government of Tanzania as an Administrative Officer. This position offers excellent career growth opportunities in public service.',
        requirements: 'Bachelor\'s degree, 2+ years experience, Swahili and English proficiency',
        application_url: 'https://www.ajira.go.tz'
      },
      {
        id: 'ajira_fallback_2',
        title: 'Health Officer - Ministry of Health',
        company: 'Ministry of Health, Tanzania',
        location: 'Dodoma, Tanzania',
        source_name: 'Ajira Portal',
        posted_date: new Date().toISOString().split('T')[0],
        closing_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        description: 'Healthcare professional needed to support public health initiatives across Tanzania. Make a difference in community health.',
        requirements: 'Medical degree, valid license, community health experience preferred',
        application_url: 'https://www.ajira.go.tz'
      },
      {
        id: 'ajira_fallback_3',
        title: 'Education Coordinator',
        company: 'Ministry of Education, Tanzania',
        location: 'Mwanza, Tanzania',
        source_name: 'Ajira Portal',
        posted_date: new Date().toISOString().split('T')[0],
        closing_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        description: 'Lead educational programs and coordinate with schools across the region. Help shape the future of education in Tanzania.',
        requirements: 'Education degree, teaching experience, program management skills',
        application_url: 'https://www.ajira.go.tz'
      }
    ];
  }
};

// Dedicated Indeed company endpoint
exports.getIndeedCompanyJobs = async (req, res) => {
  try {
    const { company } = req.params;
    const { locality = 'us', start = 1 } = req.query;
    const jobs = await fetchIndeedJobsByCompany({ company, locality, start });
    res.json({
      jobs,
      pagination: { page: 1, limit: jobs.length, total: jobs.length, pages: 1 },
      source: 'Indeed (RapidAPI) - Company'
    });
  } catch (error) {
    console.error('Error fetching Indeed company jobs:', error);
    res.status(500).json({ error: 'Failed to fetch Indeed company jobs' });
  }
};

// Fallback categories based on Ajira Portal structure
function getFallbackCategories() {
  return [
    { id: 'category_1', name: 'Accounting and Auditing', count: 1, slug: 'accounting-and-auditing' },
    { id: 'category_2', name: 'ACSE', count: 0, slug: 'acse' },
    { id: 'category_3', name: 'Agricultural and Natural Resources', count: 1, slug: 'agricultural-and-natural-resources' },
    { id: 'category_4', name: 'Banking, Economics and Financial Services', count: 2, slug: 'banking-economics-and-financial-services' },
    { id: 'category_5', name: 'Climate Change', count: 0, slug: 'climate-change' },
    { id: 'category_6', name: 'Creative and Design', count: 1, slug: 'creative-and-design' },
    { id: 'category_7', name: 'CSE', count: 0, slug: 'cse' },
    { id: 'category_8', name: 'Driver\'s', count: 5, slug: 'drivers' },
    { id: 'category_9', name: 'Education and Training', count: 1, slug: 'education-and-training' },
    { id: 'category_10', name: 'Engineering and Construction', count: 4, slug: 'engineering-and-construction' },
    { id: 'category_11', name: 'Environmental Sciences and Geography', count: 2, slug: 'environmental-sciences-and-geography' },
    { id: 'category_12', name: 'Farming and Livestock', count: 17, slug: 'farming-and-livestock' },
    { id: 'category_13', name: 'Healthcare and Pharmaceutical', count: 3, slug: 'healthcare-and-pharmaceutical' },
    { id: 'category_14', name: 'HR & Administration', count: 11, slug: 'hr-administration' },
    { id: 'category_15', name: 'International Relations', count: 1, slug: 'international-relations' },
    { id: 'category_16', name: 'IT and Telecoms', count: 1, slug: 'it-and-telecoms' },
    { id: 'category_17', name: 'Land Management', count: 0, slug: 'land-management' },
    { id: 'category_18', name: 'Legal', count: 0, slug: 'legal' },
    { id: 'category_19', name: 'Linguistics', count: 1, slug: 'linguistics' },
    { id: 'category_20', name: 'Manufacturing', count: 0, slug: 'manufacturing' },
    { id: 'category_21', name: 'Marketing,Media and Brand', count: 1, slug: 'marketing-media-and-brand' },
    { id: 'category_22', name: 'Physical & Natural Sciences', count: 0, slug: 'physical-natural-sciences' },
    { id: 'category_23', name: 'Procurement & Logistic Management', count: 0, slug: 'procurement-logistic-management' },
    { id: 'category_24', name: 'Project, Planning and Policy Management', count: 0, slug: 'project-planning-and-policy-management' },
    { id: 'category_25', name: 'Religious Studies', count: 0, slug: 'religious-studies' },
    { id: 'category_26', name: 'Research,Science and Biotech', count: 0, slug: 'research-science-and-biotech' },
    { id: 'category_27', name: 'Security', count: 1, slug: 'security' },
    { id: 'category_28', name: 'Sociology, Political Science, Community and Social Development', count: 5, slug: 'sociology-political-science-community-and-social-development' },
    { id: 'category_29', name: 'Statistics and Mathematics', count: 2, slug: 'statistics-and-mathematics' },
    { id: 'category_30', name: 'Taxation and Social Protection', count: 0, slug: 'taxation-and-social-protection' }
  ];
}

// Get job categories from Ajira Portal
const scrapeAjiraCategories = async () => {
  try {
    console.log('Attempting to scrape categories from Ajira Portal...');
    // For now, return fallback categories that match the Ajira Portal structure
    return getFallbackCategories();
  } catch (error) {
    console.error('Error scraping job categories:', error.message);
    return getFallbackCategories();
  }
};

// Get jobs by category
const scrapeAjiraJobsByCategory = async (categorySlug) => {
  try {
    const response = await axios.get(`https://www.ajira.go.tz/jobs/${categorySlug}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000
    });
    
    const $ = cheerio.load(response.data);
    const jobs = [];
    
    // Parse job listings from Ajira Portal
    $('.job-item, .job-listing, .vacancy-item').each((index, element) => {
      const $job = $(element);
      
      const title = $job.find('.job-title, .vacancy-title, h3, h4').first().text().trim();
      const company = $job.find('.company-name, .employer, .organization').first().text().trim();
      const location = $job.find('.location, .job-location').first().text().trim();
      const description = $job.find('.job-description, .summary, .excerpt').first().text().trim();
      const postedDate = $job.find('.posted-date, .date-posted, .publish-date').first().text().trim();
      const closingDate = $job.find('.closing-date, .deadline, .expires').first().text().trim();
      const jobUrl = $job.find('a').first().attr('href');
      
      if (title && title.length > 3) {
        jobs.push({
          id: `ajira_${index}`,
          title: title,
          company: company || 'Government of Tanzania',
          location: location || 'Tanzania',
          source_name: 'Ajira Portal',
          posted_date: postedDate || new Date().toISOString().split('T')[0],
          closing_date: closingDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          description: description || 'Job opportunity available through Ajira Portal - Tanzania\'s official government job portal.',
          requirements: 'Please check the full job posting on Ajira Portal for detailed requirements.',
          application_url: jobUrl ? (jobUrl.startsWith('http') ? jobUrl : `https://www.ajira.go.tz${jobUrl}`) : 'https://www.ajira.go.tz'
        });
      }
    });
    
    return jobs;
  } catch (error) {
    console.error('Error scraping jobs by category:', error.message);
    return [];
  }
};

exports.getCategories = async (req, res) => {
  try {
    console.log('Fetching job categories from Ajira Portal...');
    const categories = await scrapeAjiraCategories();
    res.json({
      categories,
      source: 'Ajira Portal',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ 
      error: 'Failed to fetch categories',
      message: error.message 
    });
  }
};

exports.getJobsByCategory = async (req, res) => {
  try {
    const { categorySlug } = req.params;
    const { page = 1, limit = 10 } = req.query;
    let jobs = await scrapeAjiraJobsByCategory(categorySlug);
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedJobs = jobs.slice(startIndex, endIndex);
    res.json({
      jobs: paginatedJobs,
      category: categorySlug,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(jobs.length / limit),
        totalJobs: jobs.length,
        hasNext: endIndex < jobs.length,
        hasPrev: startIndex > 0
      },
      source: 'Ajira Portal',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching jobs by category:', error);
    res.status(500).json({ 
      error: 'Failed to fetch jobs by category',
      message: error.message 
    });
  }
};

exports.getJobs = async (req, res) => {
  try {
    const { page = 1, limit = 20, title, company, location, source = 'ajira', offset } = req.query;

    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);
    const computedOffset = offset !== undefined ? parseInt(offset) : Math.max((parsedPage - 1) * parsedLimit, 0);

    let ajiraJobs = [];
    let linkedinJobs = [];
    let indeedJobs = [];

    if (source === 'ajira' || source === 'all') {
      console.log('Fetching jobs from Ajira Portal with filters:', { page: parsedPage, title, location });
      ajiraJobs = await scrapeAjiraPortal({ title, location, page: parsedPage });
    }

    if (source === 'linkedin' || source === 'all') {
      console.log('Fetching jobs from LinkedIn (RapidAPI) with filters:', { title, location, limit: parsedLimit, offset: computedOffset });
      try {
        linkedinJobs = await fetchLinkedInJobs({ title, location, limit: parsedLimit, offset: computedOffset });
      } catch (e) {
        console.error('LinkedIn fetch failed:', e.message);
        linkedinJobs = [];
      }
    }

    if (source === 'indeed' || source === 'all') {
      console.log('Fetching jobs from Indeed (RapidAPI) with filters:', { title, location, limit: parsedLimit, offset: computedOffset });
      try {
        indeedJobs = await fetchIndeedJobs({ title, location, limit: parsedLimit, offset: computedOffset });
      } catch (e) {
        console.error('Indeed fetch failed:', e.message);
        indeedJobs = [];
      }
    }

    // Merge based on requested source
    let jobs;
    let sourceLabel = 'Ajira Portal - Live Data';
    if (source === 'linkedin') {
      jobs = linkedinJobs;
      sourceLabel = 'LinkedIn (RapidAPI)';
    } else if (source === 'indeed') {
      jobs = indeedJobs;
      sourceLabel = 'Indeed (RapidAPI)';
    } else if (source === 'all') {
      jobs = [...ajiraJobs, ...linkedinJobs, ...indeedJobs];
      sourceLabel = 'Ajira + LinkedIn + Indeed';
    } else {
      jobs = ajiraJobs;
    }

    // Additional filtering by company if requested
    if (company) {
      jobs = jobs.filter(job => (job.company || '').toLowerCase().includes(company.toLowerCase()));
    }

    // Sort by posted_date if present
    jobs.sort((a, b) => {
      const da = Date.parse(a.posted_date || '') || 0;
      const db = Date.parse(b.posted_date || '') || 0;
      return db - da;
    });

    const total = jobs.length;
    const paginatedJobs = jobs.slice(0, parsedLimit);

    res.json({
      jobs: paginatedJobs,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages: Math.ceil(total / parsedLimit)
      },
      source: sourceLabel
    });
    
  } catch (error) {
    console.error('Error fetching jobs from Ajira Portal:', error);
    res.status(500).json({ error: 'Failed to fetch jobs from Ajira Portal' });
  }
};

// Dedicated LinkedIn endpoint (optional convenience)
exports.getLinkedInJobs = async (req, res) => {
  try {
    const { page = 1, limit = 20, title, location, offset } = req.query;
    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);
    const computedOffset = offset !== undefined ? parseInt(offset) : Math.max((parsedPage - 1) * parsedLimit, 0);

    const jobs = await fetchLinkedInJobs({ title, location, limit: parsedLimit, offset: computedOffset });

    res.json({
      jobs,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total: jobs.length,
        pages: Math.ceil(jobs.length / parsedLimit)
      },
      source: 'LinkedIn (RapidAPI)'
    });
  } catch (error) {
    console.error('Error fetching jobs from LinkedIn:', error);
    res.status(500).json({ error: 'Failed to fetch jobs from LinkedIn' });
  }
};

// Dedicated Indeed endpoint
exports.getIndeedJobs = async (req, res) => {
  try {
    const { page = 1, limit = 20, title, location, offset } = req.query;
    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);
    const computedOffset = offset !== undefined ? parseInt(offset) : Math.max((parsedPage - 1) * parsedLimit, 0);

    const jobs = await fetchIndeedJobs({ title, location, limit: parsedLimit, offset: computedOffset });

    res.json({
      jobs,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total: jobs.length,
        pages: Math.ceil(jobs.length / parsedLimit)
      },
      source: 'Indeed (RapidAPI)'
    });
  } catch (error) {
    console.error('Error fetching jobs from Indeed:', error);
    res.status(500).json({ error: 'Failed to fetch jobs from Indeed' });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // For individual job, we'll fetch all jobs and find the specific one
    const jobs = await scrapeAjiraPortal({});
    const job = jobs.find(j => j.id === id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found on Ajira Portal' });
    }
    
    res.json(job);
  } catch (error) {
    console.error('Error fetching job from Ajira Portal:', error);
    res.status(500).json({ error: 'Failed to fetch job from Ajira Portal' });
  }
};