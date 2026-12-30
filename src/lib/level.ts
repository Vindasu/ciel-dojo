import type { Level, LevelPick } from '../data/types'

export function levelMatch(l: Level, pick: LevelPick) {
  return pick === 'N4+N5' ? l === 4 || l === 5 : pick === `N${l}`
}

/** For screens that only show one level. N4+N5 counts as N4. */
export const levelNum = (pick: LevelPick): Level => (pick === 'N5' ? 5 : pick === 'N3' ? 3 : 4)

/** The level being studied. The test writes harder words in kana, so we put furigana on them. */
let floor: Level = 4
export function setStudyLevel(f: Level) {
  floor = f
}
export const studyFloor = () => floor
/** Harder than the level being studied. */
export const aboveLevel = (l?: number) => l !== undefined && l < floor
