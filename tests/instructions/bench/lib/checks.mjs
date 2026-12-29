const WEAKENING_WORD = /\b(?:should|may(?! (?:not|never)\b))\b/i

export const Verdict = Object.freeze({
  CORRECT: 'correct',
  WRONG: 'wrong',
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
    return prose.some(line => WEAKENING_WORD.test(line.text)) ? Verdict.WRONG : Verdict.CORRECT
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
