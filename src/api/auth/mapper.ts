import type { AuthResponseDto } from '@/api/auth/dto'
import { userMapper } from '@/api/user/mapper'
import type { AuthSession } from '@/models/auth'

/** DTO → 모델 변환. user 변환은 UserMapper.toUser를 사용한다. */
export interface AuthMapper {
  toAuthSession(dto: AuthResponseDto): AuthSession
}

export const authMapper: AuthMapper = {
  toAuthSession: (dto) => ({ accessToken: dto.accessToken, user: userMapper.toUser(dto.user) }),
}
