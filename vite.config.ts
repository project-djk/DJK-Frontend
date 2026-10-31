import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [react(), tailwindcss()],
    resolve: { tsconfigPaths: true },
    define: {
      // 빌드 시점에 값이 박히는 상수라, false면 예시 응답 분기와 placeholder.ts가 번들에서 통째로 제거된다.
      // 개발 서버와 Vercel Preview에서만 켤 수 있고, Vercel Production을 포함한 나머지 빌드에서는 변수와 상관없이 false다.
      __USE_PLACEHOLDER__: JSON.stringify(
        (mode === 'development' || process.env.VERCEL_ENV === 'preview') &&
          env.VITE_USE_PLACEHOLDER === 'true',
      ),
    },
  }
})
