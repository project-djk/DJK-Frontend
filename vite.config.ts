import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 세 번째 인자 ''로 VITE_ 접두사가 없는 변수(API_PROXY_TARGET)도 읽는다. 클라이언트 번들에는 들어가지 않는다.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    resolve: { tsconfigPaths: true },
    server: {
      // 백엔드에 CORS 설정이 없어서 개발 서버가 /api 요청을 백엔드로 넘긴다 (브라우저 입장에서는 같은 출처).
      proxy: env.API_PROXY_TARGET
        ? { '/api': { target: env.API_PROXY_TARGET, changeOrigin: true } }
        : undefined,
    },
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
