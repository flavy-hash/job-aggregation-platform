const AjiraScraper = require('../services/scrapers/AjiraScraper');
const Job = require('./models/Job');
const Source = require('../models/Source');

exports.scrapeJobs = async (req, res) => {
  try {
    const { source } = req.body;
    
    if (!source) {
      return res.status(400).json({ error: 'Source is required' });
    }
    
    let scraper;
    switch (source) {
      case 'ajira':
        scraper = new AjiraScraper();
        break;
      // Add more scrapers for other sources
      default:
        return res.status(400).json({ error: 'Unsupported source' });
    }
    
    const sourceConfig = await Source.findByName(source);
    if (!sourceConfig) {
      return res.status(404).json({ error: 'Source configuration not found' });
    }
    
    const jobs = await scraper.scrape();
    const results = {
      added: 0,
      updated: 0,
      errors: 0
    };
    
    for (const jobData of jobs) {
      try {
        const existingJob = await Job.findByExternalId(jobData.external_id, sourceConfig.id);
        
        if (existingJob) {
          // Update existing job
          await Job.update(existingJob.id, jobData);
          results.updated++;
        } else {
          // Create new job
          await Job.create({
            ...jobData,
            source_id: sourceConfig.id,
            source_platform: sourceConfig.name
          });
          results.added++;
        }
      } catch (error) {
        console.error('Error processing job:', error);
        results.errors++;
      }
    }
    
    // Update last scraped time
    await Source.updateLastScraped(sourceConfig.id);
    
    res.json({
      message: 'Scraping completed',
      results
    });
  } catch (error) {
    console.error('Error scraping jobs:', error);
    res.status(500).json({ error: 'Failed to scrape jobs' });
  }
};