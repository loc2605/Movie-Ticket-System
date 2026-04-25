/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1E3A8A', // Navy Blue / Deep Blue
        secondary: '#F59E0B', // Soft Gold / Amber
        background: '#F8FAFC', // Light Gray / Off-white
        text: '#0F172A', // Dark Slate
        success: '#10B981', // Green dịu
        error: '#EF4444', // Red dịu
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
