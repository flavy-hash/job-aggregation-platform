import { scrapeJobs } from '../../../lib/scraper';

export default async function handler(req, res) {
  // Basic authentication check (in production, use proper authentication)
  if (req.headers.authorization !== `Bearer ${process.env.ADMIN_API_KEY}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'POST') {
    try {
      const { source } = req.body;
      
      if (!source) {
        return res.status(400).json({ error: 'Source is required' });
      }
      
      const result = await scrapeJobs(source);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to scrape jobs' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}