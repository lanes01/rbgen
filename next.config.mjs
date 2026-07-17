/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Server Actions default to a 1 MB payload cap, which silently fails file
    // uploads (report delivery, documents). Raise it so real PDFs/DOCX go
    // through. Note: on Netlify the platform also caps function request bodies
    // (~6 MB) — for reports larger than that we'd switch to a direct
    // browser-to-Supabase-Storage upload.
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
