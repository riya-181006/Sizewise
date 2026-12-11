// Set this to false once Member 4's server is running.
// While it is true, the app uses the fake data below and no server is needed.
const USE_MOCK = true;

const BASE_URL = '/api';

const MOCK_BRANDS = [
  { brandId: 'brand-a', brandName: 'Brand A', lastChecked: '2026-12-08', isSample: true },
  { brandId: 'brand-b', brandName: 'Brand B', lastChecked: '2026-12-08', isSample: true },
  { brandId: 'brand-c', brandName: 'Brand C', lastChecked: '2026-12-08', isSample: true },
  { brandId: 'brand-d', brandName: 'Brand D (test: no size fits)', lastChecked: '2026-12-08', isSample: true },
];

// The fake answers ignore the profile. They only exist to test every screen state.
const MOCK_RESULTS = {
  'brand-a': {
    size: 'M',
    alternative: null,
    reasons: [
      { measurement: 'chest', yours: 98, range: [96, 101], status: 'match' },
      { measurement: 'waist', yours: 84, range: [81, 86], status: 'match' },
      { measurement: 'shoulders', yours: 44, range: [43, 45], status: 'match' },
    ],
  },
  'brand-b': {
    size: 'L',
    alternative: null,
    reasons: [
      { measurement: 'chest', yours: 98, range: [98, 103], status: 'match' },
      { measurement: 'waist', yours: 84, range: [84, 89], status: 'match' },
      { measurement: 'shoulders', yours: 44, range: [44, 46], status: 'match' },
    ],
  },
  'brand-c': {
    size: 'M',
    alternative: 'L',
    reasons: [
      { measurement: 'chest', yours: 98, range: [95, 99], status: 'match' },
      { measurement: 'waist', yours: 84, range: [79, 83], status: 'borderline' },
      { measurement: 'shoulders', yours: 44, range: [42, 44], status: 'match' },
    ],
  },
  'brand-d': {
    size: null,
    alternative: null,
    reasons: [],
  },
};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(BASE_URL + path, options);
  } catch (err) {
    throw new Error('Cannot reach the server. Please try again.');
  }

  if (!response.ok) {
    let message = 'Something went wrong. Please try again.';
    try {
      const data = await response.json();
      if (data && data.error) {
        message = data.error;
      }
    } catch (err) {
      // The server sent no readable error, so keep the default message.
    }
    throw new Error(message);
  }

  return response.json();
}

// GET /api/brands
export async function getBrands() {
  if (USE_MOCK) {
    await wait(300);
    return MOCK_BRANDS;
  }
  return request('/brands');
}

// POST /api/recommend
export async function getRecommendation(brandId, profile) {
  if (USE_MOCK) {
    await wait(500);
    const result = MOCK_RESULTS[brandId];
    if (!result) {
      throw new Error('This brand was not found.');
    }
    return result;
  }
  return request('/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brandId, profile }),
  });
}
