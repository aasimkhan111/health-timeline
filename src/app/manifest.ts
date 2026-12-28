import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Health Timeline & Medical Records",
    short_name: "Health Timeline",
    description: "Instant clinical dossier, treatment timeline, and fast 1-click report viewer.",
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f8fc',
    theme_color: '#2563eb',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any'
      },
      {
        src: '/icons/icon.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
        purpose: 'maskable'
      }
    ]
  };
}
