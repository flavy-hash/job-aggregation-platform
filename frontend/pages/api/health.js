export default async function handler(req, res) {
    if (req.method === 'GET') {
      try {
        // Add any health checks here (database connection, etc.)
        res.status(200).json({ 
          status: 'OK', 
          timestamp: new Date().toISOString(),
          uptime: process.uptime()
        });
      } catch (error) {
        res.status(500).json({ error: 'Service unhealthy' });
      }
    } else {
      res.setHeader('Allow', ['GET']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  }