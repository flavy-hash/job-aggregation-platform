const db = require('./utils/database');

class Job {
  static async findAll(filters = {}) {
    let query = `
      SELECT j.*, s.name as source_name 
      FROM jobs j 
      LEFT JOIN sources s ON j.source_id = s.id 
      WHERE j.is_active = true
    `;
    const params = [];
    
    if (filters.title) {
      query += ' AND j.title LIKE ?';
      params.push(`%${filters.title}%`);
    }
    
    if (filters.company) {
      query += ' AND j.company LIKE ?';
      params.push(`%${filters.company}%`);
    }
    
    if (filters.location) {
      query += ' AND j.location LIKE ?';
      params.push(`%${filters.location}%`);
    }
    
    if (filters.source) {
      query += ' AND s.name = ?';
      params.push(filters.source);
    }
    
    query += ' ORDER BY j.posted_date DESC';
    
    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit));
    }
    
    if (filters.offset) {
      query += ' OFFSET ?';
      params.push(parseInt(filters.offset));
    }
    
    const [rows] = await db.execute(query, params);
    return rows;
  }
  
  static async findById(id) {
    const [rows] = await db.execute(
      `SELECT j.*, s.name as source_name 
       FROM jobs j 
       LEFT JOIN sources s ON j.source_id = s.id 
       WHERE j.id = ? AND j.is_active = true`,
      [id]
    );
    return rows[0];
  }
  
  static async findByExternalId(externalId, sourceId) {
    const [rows] = await db.execute(
      'SELECT * FROM jobs WHERE external_id = ? AND source_id = ?',
      [externalId, sourceId]
    );
    return rows[0];
  }
  
  static async create(jobData) {
    const {
      external_id, title, description, requirements, company, location,
      application_url, source_id, source_platform, posted_date, closing_date
    } = jobData;
    
    const [result] = await db.execute(
      `INSERT INTO jobs 
       (external_id, title, description, requirements, company, location, 
        application_url, source_id, source_platform, posted_date, closing_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        external_id, title, description, requirements, company, location,
        application_url, source_id, source_platform, posted_date, closing_date
      ]
    );
    
    return result.insertId;
  }
  
  static async update(id, jobData) {
    const fields = [];
    const params = [];
    
    Object.keys(jobData).forEach(key => {
      if (jobData[key] !== undefined) {
        fields.push(`${key} = ?`);
        params.push(jobData[key]);
      }
    });
    
    params.push(id);
    
    const [result] = await db.execute(
      `UPDATE jobs SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      params
    );
    
    return result.affectedRows;
  }
  
  static async updateStatusByExternalId(externalId, sourceId, isActive) {
    const [result] = await db.execute(
      'UPDATE jobs SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE external_id = ? AND source_id = ?',
      [isActive, externalId, sourceId]
    );
    
    return result.affectedRows;
  }
  
  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM jobs j WHERE j.is_active = true';
    const params = [];
    
    if (filters.title) {
      query += ' AND j.title LIKE ?';
      params.push(`%${filters.title}%`);
    }
    
    if (filters.company) {
      query += ' AND j.company LIKE ?';
      params.push(`%${filters.company}%`);
    }
    
    if (filters.location) {
      query += ' AND j.location LIKE ?';
      params.push(`%${filters.location}%`);
    }
    
    if (filters.source) {
      query += ' AND j.source_platform = ?';
      params.push(filters.source);
    }
    
    const [rows] = await db.execute(query, params);
    return rows[0].count;
  }
}

module.exports = Job;