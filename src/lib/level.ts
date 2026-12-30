import type { Level, LevelPick } from '../data/types'

export function levelMatch(l: Level, pick: LevelPick) {
  return pick === 'N4+N5' ? l === 4 || l === 5 : pick === `N${l}`
}

/** One level number for screens that show a single level (N4+N5 counts as N4). */
export const levelNum = (pick: LevelPick): Level => (pick === 'N5' ? 5 : pick === 'N3' ? 3 : 4)

/** The lowest level being studied: words above it get furigana, as they would be in kana on that test. */
let floor: Level = 4
export function setStudyLevel(f: Level) {
  floor = f
}
export const studyFloor = () => floor
/** Above the level being studied (written in kana / with furigana on that test). */
export const aboveLevel = (l?: number) => l !== undefined && l < floor
