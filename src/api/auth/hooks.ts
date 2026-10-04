import type { UseMutationResult } from '@tanstack/react-query'
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  SendVerificationCodeInput,
  VerifyCodeInput,
} from '@/models/auth'

/**
 * 화면에서 사용하는 auth 훅.
 * 구현 시에는 rules-of-hooks lint가 인식하도록 `export const useLogin: AuthHooks['useLogin'] = ...`처럼 개별 export한다.
 */
export interface AuthHooks {
  /** 성공 시 authStore에 세션 저장 */
  useLogin(): UseMutationResult<AuthSession, Error, LoginInput>
  /** 성공·실패와 관계없이 authStore와 Query 캐시를 비움 */
  useLogout(): UseMutationResult<void, Error, void>
  /** 성공 시 자동 로그인 (authStore에 세션 저장) */
  useRegister(): UseMutationResult<AuthSession, Error, RegisterInput>
  useSendVerificationCode(): UseMutationResult<void, Error, SendVerificationCodeInput>
  useVerifyCode(): UseMutationResult<void, Error, VerifyCodeInput>
}
