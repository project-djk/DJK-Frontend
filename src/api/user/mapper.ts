import type { UserDto } from '@/api/user/dto'
import type { User } from '@/models/user'

/** DTO → 모델 변환. API 계층에서만 사용해 DTO가 화면 계층까지 전달되지 않게 한다. */
export interface UserMapper {
  toUser(dto: UserDto): User
}

export const userMapper: UserMapper = {
  toUser: (dto) => ({
    id: dto.id,
    email: dto.email,
    nickname: dto.nickname,
    isOnboarded: dto.isOnboarded,
  }),
}
