import react from '@vitejs/plugin-react';
export default { plugins: [react()], server: { host: true, allowedHosts: true } };   // host/allowedHosts: lets phones and dev-tunnel links open the site
