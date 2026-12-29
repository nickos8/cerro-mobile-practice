const themed = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./app/**/*.js', './src/**/*.js'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // The same in light and dark mode
        brand: {
          DEFAULT: '#31d7b4',
          50: themed('brand-50'),
          100: themed('brand-100'),
          700: themed('brand-700'),
          800: themed('brand-800'),
        },
        onbrand: '#1f2423', // text on brand
        danger: { DEFAULT: '#d92d2d', 50: themed('danger-50'), 800: themed('danger-800') },
        // Change with dark mode, see global.css
        warn: { 50: themed('warn-50'), 800: themed('warn-800') },
        page: themed('page'),
        card: themed('card'),
        ink: themed('ink'),
        muted: themed('muted'),
        line: themed('line'),
      },
      fontFamily: {
        barlow: ['Barlow_400Regular'],
        'barlow-bold': ['Barlow_700Bold'],
      },
    },
  },
};
