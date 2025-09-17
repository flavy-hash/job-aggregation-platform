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
  const nested = item?.job_location || item?.location_obj || item?.locationObject || item?.jobLocation || {};
  const fromArray = (arr, key) => Array.isArray(arr) ? pick(...arr.map(x => x?.[key])) : '';
  const locationsArr = item?.locations || item?.job_locations || [];
  const cityFromArr = fromArray(locationsArr, 'city');
  const stateFromArr = fromArray(locationsArr, 'state');
  const countryFromArr = fromArray(locationsArr, 'country');
  const formattedFromArr = fromArray(locationsArr, 'formatted') || fromArray(locationsArr, 'label');

  const city = pick(item?.city, nested?.city, item?.job_city, item?.jobCity, item?.job_location_city, cityFromArr);
  const state = pick(item?.state, nested?.state, item?.region, item?.job_state, item?.jobState, item?.job_location_state, stateFromArr);
  const country = pick(item?.country, nested?.country, item?.job_country, item?.jobCountry, item?.job_location_country, countryFromArr);
  const area = pick(item?.area, nested?.area, item?.district);
  const text = pick(item?.formatted_location, item?.formattedLocation, item?.location, item?.location_text, item?.job_location_text, nested?.text, formattedFromArr, nested?.label, nested?.formatted);
  const remote = (item?.is_remote || item?.remote || nested?.remote) ? 'Remote' : '';
  const parts = [city, state, country].filter(Boolean);
  const joined = parts.join(', ');
  const withArea = area && !joined.includes(area) ? `${area}, ${joined || ''}`.replace(/, $/, '') : joined;
  let base = pick(withArea, text);
  if (!base) {
    base = pick(nested?.city, nested?.state, nested?.country, item?.country, item?.state, item?.city);
  }
  if (!base && remote) base = remote;
  return base;
}

async function fetchLinkedInJobs({ title, location, limit = 10, offset = 0 }) {
  const base = {
    method: 'GET',
    url: 'https://linkedin-job-search-api.p.rapidapi.com/active-jb-7d',
    headers: {
      'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      'x-rapidapi-host': 'linkedin-job-search-api.p.rapidapi.com'
    }
  };

  // Build params without wrapping quotes and omit empties
  const buildParams = (t, l) => {
    const p = { limit, offset };
    if (t) p.title_filter = t;
    if (l) p.location_filter = l;
    return p;
  };

  try {
    // Attempt 1: title + location if provided
    let response = await axios.request({ ...base, params: buildParams(title || 'Software Engineer', location || 'United States') });
    let items = response.data?.data || response.data || [];

    if (!Array.isArray(items) || items.length === 0) {
      console.warn('LinkedIn API returned no items for title+location. Keys:', Object.keys(response.data || {}));
      // Attempt 2: title only
      response = await axios.request({ ...base, params: buildParams(title || 'Software Engineer', undefined) });
      items = response.data?.data || response.data || [];
    }

    if (!Array.isArray(items) || items.length === 0) {
      console.warn('LinkedIn API returned no items for title-only. Trying no filters.');
      // Attempt 3: no filters
      response = await axios.request({ ...base, params: buildParams(undefined, undefined) });
      items = response.data?.data || response.data || [];
    }

    if (!Array.isArray(items) || items.length === 0) {
      console.warn('LinkedIn API returned no items after all attempts.');
      return [];
    }

    const jobs = items.map((item, idx) => {
      const id = item?.id || item?.job_id || `${item?.title?.slice(0, 10)}-${idx}`;
      const titleOut = item?.title || item?.job_title || 'No Title';
      const company = item?.company_name || item?.company || item?.employer_name || 'No Company';
      const urlOut = item?.url || item?.job_url || item?.link || item?.application_url;
      const posted = item?.posted_date || item?.posted_at || item?.created_at;
      const loc = buildLocation(item);

      const desc = stripHtml(pick(
        item?.description,
        item?.job_description,
        item?.description_text,
        item?.job_description_text,
        item?.summary,
        item?.snippet,
        item?.details,
        item?.about,
        item?.content,
        item?.jobDetails,
        item?.job_summary
      ));

      const result = {
        id: String(id),
        title: titleOut,
        company,
        location: loc || 'Unspecified',
        source_name: 'LinkedIn (RapidAPI)',
        posted_date: posted?.split('T')[0] || posted,
        closing_date: '',
        description: desc || `${titleOut} at ${company}${loc ? ' - ' + loc : ''}`,
        requirements: '',
        application_url: urlOut || '',
        raw: item,
      };

      if (!result.location || result.location === 'Unspecified' || !result.description || result.description.length < 10) {
        console.warn('LinkedIn item missing fields, sample keys:', Object.keys(item || {}));
      }

      return result;
    });

    return jobs;
  } catch (error) {
    console.error('Error fetching LinkedIn jobs:', error.response ? error.response.data : error.message);
    return [];
  }
}

module.exports = { fetchLinkedInJobs };