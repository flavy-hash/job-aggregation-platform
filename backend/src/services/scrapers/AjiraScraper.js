const puppeteer = require('puppeteer');

class AjiraScraper {
  constructor() {
    this.baseUrl = 'https://ajira.go.tz';
    this.jobsUrl = 'https://ajira.go.tz/jobs';
  }
  
  async scrape() {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      
      // Set user agent to avoid blocking
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      console.log('Navigating to Ajira portal...');
      await page.goto(this.jobsUrl, { waitUntil: 'networkidle2', timeout: 30000 });
      
      // Wait for job listings to load
      await page.waitForSelector('.job-listings', { timeout: 10000 });
      
      // Extract job data
      const jobs = await page.evaluate((baseUrl) => {
        const jobElements = document.querySelectorAll('.job-listing');
        const results = [];
        
        jobElements.forEach(element => {
          const titleElem = element.querySelector('.job-title a');
          const companyElem = element.querySelector('.company');
          const locationElem = element.querySelector('.location');
          const dateElem = element.querySelector('.post-date');
          const descriptionElem = element.querySelector('.description');
          
          if (titleElem && titleElem.href) {
            const jobUrl = titleElem.href.startsWith('http') ? 
              titleElem.href : `${baseUrl}${titleElem.href}`;
            
            results.push({
              external_id: jobUrl.split('/').pop() || Date.now().toString(),
              title: titleElem.textContent.trim(),
              company: companyElem ? companyElem.textContent.trim() : 'Government of Tanzania',
              location: locationElem ? locationElem.textContent.trim() : 'Tanzania',
              application_url: jobUrl,
              description: descriptionElem ? descriptionElem.textContent.trim() : '',
              requirements: '',
              posted_date: dateElem ? dateElem.textContent.trim() : new Date().toISOString().split('T')[0],
              closing_date: null // Ajira doesn't always show closing date in listing
            });
          }
        });
        
        return results;
      }, this.baseUrl);
      
      await browser.close();
      return jobs;
      
    } catch (error) {
      await browser.close();
      console.error('Error scraping Ajira:', error);
      throw error;
    }
  }
}

module.exports = AjiraScraper;