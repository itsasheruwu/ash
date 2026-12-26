export type DevTool = {
  id: 'claude' | 'chatgpt'
  name: string
  priceLabel: string
  /** When set, price is clickable and reveals this note. */
  priceDetail?: string
  /** When set, first matching label in priceDetail becomes a link. */
  priceDetailLink?: {
    label: string
    href: string
  }
}

export const codingLanguages = [
  'TypeScript',
  'JavaScript',
  'Java',
  'Swift',
  'Python',
  'Rust',
  'C#',
  'C',
  'HTML',
  'CSS',
  'Shell',
  'PowerShell',
  'GLSL',
  'Metal',
  'Rhai',
  'Dockerfile',
] as const

export const devTools: DevTool[] = [
  {
    id: 'claude',
    name: 'Claude Max 5x',
    priceLabel: '$100/mo',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT Pro 20x',
    priceLabel: '$200/mo',
  },
]
