import crypto from 'crypto';

/**
 * Generate a dummy meeting link for sessions.
 * In production, replace with a real Google Meet / Zoom API integration.
 */
export const generateMeetLink = () => {
  const randomId = crypto.randomBytes(5).toString('hex');
  const providers = [
    `https://meet.google.com/skillswap-${randomId}`,
    `https://zoom.us/j/skillswap-${randomId}`,
  ];
  return providers[Math.floor(Math.random() * providers.length)];
};
