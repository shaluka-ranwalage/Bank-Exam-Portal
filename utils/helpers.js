// utils/helpers.js
import crypto from 'crypto';

// Generate random token for candidate exam links
export const generateToken = (length = 16) => {
  return crypto.randomBytes(length).toString('hex');
};

// Convert CSV string to array of objects
export const parseCSV = (csvString) => {
  const lines = csvString.split('\n').filter(l => l.trim() !== '');
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = values[i]);
    return obj;
  });
};
