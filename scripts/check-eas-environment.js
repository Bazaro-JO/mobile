const value = process.env.EXPO_PUBLIC_API_URL;
let url;
try {
  url = new URL(value);
} catch {
  throw new Error('Set EXPO_PUBLIC_API_URL in the selected EAS environment to a valid API URL.');
}
if (!['http:', 'https:'].includes(url.protocol)) {
  throw new Error('EXPO_PUBLIC_API_URL must use HTTP or HTTPS.');
}
