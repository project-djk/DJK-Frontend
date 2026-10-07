import { authApi } from '@/api/auth/api'
import { useAuthStore } from '@/stores/useAuthStore'

/**
 * 인증 세션 관리. AuthApi.refresh와 useAuthStore를 연결한다.
 * HTTP Client(HttpClientConfig.onUnauthorized)와 앱 시작 시점에서만 사용하고 화면에서는 직접 호출하지 않는다.
 */
export interface SessionManager {
  /** 앱 시작(새로고침) 시 refresh로 세션을 복구한다. 실패하면 guest 상태로 둔다. */
  restore(): Promise<void>
  /**
   * access token을 재발급해 store에 반영하고 성공 여부를 반환한다.
   * 여러 요청이 동시에 401을 받아도 refresh 요청은 한 번만 보낸다.
   */
  refresh(): Promise<boolean>
}

/** 앱 시작 시 세션 복구만 구현. refresh(401 재발급)는 로그인 구현 시 추가해 HTTP Client에 연결한다. */
export const sessionManager: Pick<SessionManager, 'restore'> = {
  restore: async () => {
    const { setSession, clearSession } = useAuthStore.getState()
    try {
      setSession(await authApi.refresh())
    } catch {
      clearSession()
    }
  },
}
