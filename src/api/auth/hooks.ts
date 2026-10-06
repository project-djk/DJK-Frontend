import type { UseMutationResult } from '@tanstack/react-query'
import type { ApiError } from '@/lib/http'
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  SendVerificationCodeInput,
  VerifyCodeInput,
} from '@/models/auth'

/**
 * 화면에서 사용하는 auth 훅. 에러의 code는 AuthErrorCode 값이거나 공통 코드('NETWORK_ERROR' 등)다.
 * 구현 시에는 rules-of-hooks lint가 인식하도록 `export const useLogin: AuthHooks['useLogin'] = ...`처럼 개별 export한다.
 */
export interface AuthHooks {
  /** 성공 시 authStore에 세션 저장 */
  useLogin(): UseMutationResult<AuthSession, ApiError, LoginInput>
  /** 성공·실패와 관계없이 authStore와 Query 캐시를 비움 */
  useLogout(): UseMutationResult<void, ApiError, void>
  /** 성공 시 자동 로그인 (authStore에 세션 저장) */
  useRegister(): UseMutationResult<AuthSession, ApiError, RegisterInput>
  useSendVerificationCode(): UseMutationResult<void, ApiError, SendVerificationCodeInput>
  useVerifyCode(): UseMutationResult<void, ApiError, VerifyCodeInput>
}
