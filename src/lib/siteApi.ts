// Pages is static. Use the same public counters and avatar as the custom domain.
// Vite serves isolated development counters locally.
export const siteApi = import.meta.env.PROD ? 'https://calicoism.dev/api' : '/api'
