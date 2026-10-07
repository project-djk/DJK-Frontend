import type { AuthResponseDto } from '@/api/auth/dto'
import { authMapper } from '@/api/auth/mapper'
import { authPlaceholder } from '@/api/auth/placeholder'
import { httpClient } from '@/api/client'
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
  SendVerificationCodeInput,
  VerifyCodeInput,
} from '@/models/auth'

/** /api/v1/auth/* 호출. 요청은 Input → DTO, 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface AuthApi {
  /** POST /auth/login */
  login(input: LoginInput): Promise<AuthSession>
  /** POST /auth/logout */
  logout(): Promise<void>
  /** POST /auth/register: 가입 후 자동 로그인되므로 세션을 반환 */
  register(input: RegisterInput): Promise<AuthSession>
  /** POST /auth/send-verification-code */
  sendVerificationCode(input: SendVerificationCodeInput): Promise<void>
  /** POST /auth/verify-code */
  verifyCode(input: VerifyCodeInput): Promise<void>
  /** POST /auth/refresh: 화면에서 직접 호출하지 않음 (앱 시작 시 세션 복구, 401 응답 시 재발급용) */
  refresh(): Promise<AuthSession>
}

/** 세션 복구용 refresh만 구현. 나머지는 로그인·회원가입 화면 구현 시 추가해 AuthApi 전체를 만족시킨다. */
export const authApi: Pick<AuthApi, 'refresh'> = {
  refresh: async () =>
    authMapper.toAuthSession(
      __USE_PLACEHOLDER__ ? authPlaceholder.refresh() : await httpClient.post<AuthResponseDto>('/auth/refresh'),
    ),
}
