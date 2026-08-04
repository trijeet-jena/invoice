// Central API configuration
// When running locally: uses http://localhost:3001
// When deployed to production: reads from VITE_API_URL env variable
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default API_BASE;
