// Central API configuration
// When running locally: uses http://localhost:3001
// When deployed in production: uses VITE_API_URL or the same origin.
const API_BASE = import.meta.env.VITE_API_URL || '';

export default API_BASE;
