/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#06182f',
        midnight: '#0a2540',
        gold: '#c9962e',
        'gold-deep': '#936814',
        paper: '#f7f8fa',
        mist: '#e7edf3',
        graphite: '#2d3748',
        sage: '#23715f',
        cloud: '#f1f4f8',
      },
      boxShadow: {
        soft: '0 14px 40px rgba(6, 24, 47, 0.10)',
      },
      backgroundImage: {
        'fine-grid':
          'linear-gradient(rgba(6,24,47,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(6,24,47,0.05) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
}
