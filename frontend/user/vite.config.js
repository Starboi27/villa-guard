import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from 'tailwindcss'

const tailwindConfig = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: { DEFAULT: 'var(--card)', foreground: 'var(--card-foreground)' },
        popover: { DEFAULT: 'var(--popover)', foreground: 'var(--popover-foreground)' },
        primary: { DEFAULT: 'var(--primary)', foreground: 'var(--primary-foreground)' },
        secondary: { DEFAULT: 'var(--secondary)', foreground: 'var(--secondary-foreground)' },
        muted: { DEFAULT: 'var(--muted-surface)', foreground: 'var(--muted)' },
        accent: { DEFAULT: 'var(--accent)', foreground: 'var(--accent-foreground)' },
        destructive: 'var(--destructive)',
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
}

// 소개 페이지가 있는 데모 빌드에서만 검색·링크 미리보기 문구를 바꿉니다.
const portfolioHtml = {
  name: 'portfolio-html',
  transformIndexHtml: (html) => {
    const title = '이창현 · VILLA-GUARD 프론트엔드 포트폴리오'
    const description = '빌라 현관 앞 침입 의심 상황을 해당 세대에 알리는 서비스. 주민 웹과 운영자 웹을 만든 과정과 동작하는 데모입니다.'
    return html
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>\n    <meta property="og:title" content="${title}" />\n    <meta property="og:description" content="${description}" />`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*/, `$1${description}`)
  },
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), loadEnv(mode, '.', '').VITE_ENABLE_DEMO === 'true' && portfolioHtml],
  css: {
    postcss: {
      plugins: [tailwindcss(tailwindConfig)],
    },
  },
  server: {
    proxy: {
      '/api': {
        target: loadEnv(mode, '.', '').API_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
}))
