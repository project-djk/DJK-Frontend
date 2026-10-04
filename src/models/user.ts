/** 화면에서 사용하는 사용자 모델. API 응답(UserDto)은 UserMapper를 거쳐 이 형태로 변환된다. */
export interface User {
  id: number
  email: string
  nickname: string
  /** 웹 사용법 튜토리얼(온보딩) 완료 여부 */
  isOnboarded: boolean
}
