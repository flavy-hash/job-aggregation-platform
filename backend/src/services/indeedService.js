const axios = require('axios');

function stripHtml(html) {
  return html ? String(html).replace(/<[^>]*>/g, '') : '';
}

function pick(...args) {
  for (const arg of args) {
    if (arg !== null && arg !== undefined && arg !== '') {
      return arg;
    }
  }
  return '';
}

function buildLocation(item) {
  return pick(item?.location, item?.formatted_location, item?.company_location);
}

async function fetchIndeedJobs({ title, location, limit = 20, offset = 0 }) {
  const options = {
    method: 'GET',
    url: 'https://indeed12.p.rapidapi.com/jobs/search',
    params: {
      query: title || 'Software Engineer',
      location: location || 'USA',
      page_id: Math.floor(offset / limit) + 1,
    },
    headers: {
      'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      'x-rapidapi-host': 'indeed12.p.rapidapi.com'
    }
  };

  try {
    const response = await axios.request(options);
    const items = response.data?.hits || [];

    if (!Array.isArray(items) || items.length === 0) {
      console.warn('Indeed API returned no items. Response keys:', Object.keys(response.data || {}));
      return [];
    }

    const jobs = items.map((item, idx) => {
      const id = item?.id || `indeed_${offset + idx}`;
      const titleOut = item?.title || 'No Title';
      const company = item?.company_name || 'No Company';
      const urlOut = item?.url;
      const posted = item?.posted_at_string;
      const loc = buildLocation(item);
      const desc = stripHtml(pick(item?.description, item?.snippet));

      return {
        id: String(id),
        title: titleOut,
        company,
        location: loc || 'Unspecified',
        source_name: 'Indeed (RapidAPI)',
        posted_date: posted,
        closing_date: '',
        description: desc || `${titleOut} at ${company}`,
        requirements: '',
        application_url: urlOut || '',
        raw: item,
      };
    });

    return jobs;
  } catch (error) {
    console.error('Error fetching Indeed jobs:', error.response ? error.response.data : error.message);
    return [];
  }
}

async function fetchIndeedJobsByCompany({ company, locality = 'us', start = 1 }) {
  if (!company) return [];

  const options = {
    method: 'GET',
    url: `https://indeed12.p.rapidapi.com/company/${encodeURIComponent(company)}/jobs`,
    params: {
      locality,
      start: String(start)
    },
    headers: {
      'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      'x-rapidapi-host': 'indeed12.p.rapidapi.com'
    }
  };

  try {
    const response = await axios.request(options);
    const items = response.data?.hits || response.data?.jobs || [];

    if (!Array.isArray(items) || items.length === 0) {
      console.warn('Indeed Company API returned no items. Keys:', Object.keys(response.data || {}));
      return [];
    }

    return items.map((item, idx) => {
      const id = item?.id || `${company}_indeed_${start}_${idx}`;
      const titleOut = item?.title || 'No Title';
      const comp = item?.company_name || company;
      const urlOut = item?.url;
      const posted = item?.posted_at_string;
      const loc = buildLocation(item);
      const desc = stripHtml(pick(item?.description, item?.snippet));

      return {
        id: String(id),
        title: titleOut,
        company: comp,
        location: loc || 'Unspecified',
        source_name: 'Indeed (RapidAPI)',
        posted_date: posted,
        closing_date: '',
        description: desc || `${titleOut} at ${comp}`,
        requirements: '',
        application_url: urlOut || '',
        raw: item,
      };
    });
  } catch (error) {
    console.error('Error fetching Indeed company jobs:', error.response ? error.response.data : error.message);
    return [];
  }
}

module.exports = { fetchIndeedJobs, fetchIndeedJobsByCompany };
