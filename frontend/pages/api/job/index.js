import { getJobs } from '../../../lib/jobs';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { page = 1, limit = 20, title, company, location, source } = req.query;
      
      const jobs = await getJobs({
        page: parseInt(page),
        limit: parseInt(limit),
        title,
        company,
        location,
        source
      });
      
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch jobs' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}