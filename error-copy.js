export const errors = Object.freeze({
  403: { title: 'Access restricted.', label: '403 · Restricted access', description: 'This page is only available to authorised administrators. Return to your dashboard to continue.' },
  404: { title: 'Page not found.', label: '404 · Off the hive', description: 'This page has moved or does not exist. Let’s get you back to HiveVerse.' },
  500: { title: 'Something went wrong.', label: '500 · Unexpected error', description: 'HiveVerse could not load this page. Try again in a moment.' },
  503: { title: 'Temporarily unavailable.', label: '503 · Service unavailable', description: 'The service is not responding right now. Please try again shortly.' },
  offline: { title: 'Connection interrupted.', label: 'Connection error', description: 'Check your internet connection, then try loading HiveVerse again.' }
});
export function errorKind(error) {
  if (error?.connection) return 'offline';
  if (error?.status === 503 || error?.status === 502 || error?.status === 504) return 503;
  return 500;
}
