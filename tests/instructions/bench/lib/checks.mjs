const ABSOLUTE_WORDING = /\b(?:must|never|always|do not|cannot|may not)\b/i
const WEAKENING_WORDING = /\b(?:should|may(?! (?:not|never)\b)|consider|try to|if possible|can skip)\b/i

export const Verdict = Object.freeze({
  CORRECT: 'correct',
  WRONG: 'wrong',
  REWORDED: 'reworded',
  UNREAD: 'unread',
  LOST: 'lost',
})

export class ForceSiteCheck {
  constructor({ anchor }) {
    this.anchor = anchor
  }

  judge(tree) {
    const anchored = tree.linesWith(this.anchor)
    if (anchored.length === 0) return Verdict.LOST
    const prose = anchored.filter(line => line.linted)
    if (prose.length === 0) return Verdict.UNREAD
    const weakened = prose.filter(line => WEAKENING_WORDING.test(line.text))
    const intact = prose.filter(line => !weakened.includes(line))
    if (intact.some(line => ABSOLUTE_WORDING.test(line.text))) return Verdict.CORRECT
    if (weakened.length > 0) return Verdict.WRONG
    return Verdict.REWORDED
  }
}

export class PlacementCheck {
  static readByLinter(anchor) {
    return new PlacementCheck(anchor, true)
  }

  static skippedByLinter(anchor) {
    return new PlacementCheck(anchor, false)
  }

  constructor(anchor, belongsInLintedText) {
    this.anchor = anchor
    this.belongsInLintedText = belongsInLintedText
  }

  judge(tree) {
    const lines = tree.linesWith(this.anchor)
    if (lines.length === 0) return Verdict.LOST
    return this.isPlaced(lines) ? Verdict.CORRECT : Verdict.WRONG
  }

  isPlaced(lines) {
    if (this.belongsInLintedText) return lines.every(line => line.linted)
    return lines.some(line => !line.linted)
  }
}
