
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OrçaTech - Gestão de Obras',
    short_name: 'OrçaTech',
    description: 'Sistema profissional de orçamento e gestão para construção civil.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1d4ed8',
    icons: [
      {
        src: 'https://picsum.photos/seed/orca-icon/192/192',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'https://picsum.photos/seed/orca-icon/512/512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
