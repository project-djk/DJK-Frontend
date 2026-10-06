import type { KeywordDto } from '@/api/keyword/dto'
import type { Keyword } from '@/models/keyword'

/** DTO → 모델 변환. API 계층에서만 사용해 DTO가 화면 계층까지 전달되지 않게 한다. */
export interface KeywordMapper {
  toKeyword(dto: KeywordDto): Keyword
}
