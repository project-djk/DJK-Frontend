/**
 * 백엔드 점수(트렌드 지수·Potential 점수·연관도, 0~100) → 모델 점수(0~1).
 * 모델과 화면은 0~1을 기준으로 하므로 mapper에서 점수를 옮길 때는 반드시 이 함수를 거친다.
 */
export function toUnitScore(score100: number): number {
  return score100 / 100
}
