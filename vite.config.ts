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
      // 빌드 시점에 값이 박히는 상수라, 프로덕션 빌드에서는 예시 응답 분기와 placeholder.ts가 통째로 제거된다.
      __USE_PLACEHOLDER__: JSON.stringify(
        mode === 'development' && env.VITE_USE_PLACEHOLDER === 'true',
      ),
    },
  }
})
