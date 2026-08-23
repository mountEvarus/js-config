import * as tailwindcss from 'prettier-plugin-tailwindcss'

/** @type {import('prettier').Config} */
export default {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  tabWidth: 2,
  plugins: [tailwindcss],
  tailwindStylesheet: './src/styles.css',
}
