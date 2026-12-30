import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HOOK = fileURLToPath(new URL('../../plugins/instructions/hooks/lint-edit.sh', import.meta.url))
const PASSED = 0
const USER_ERROR = 1
const MODEL_ALERT = 2

class EditedFile {
  constructor(directory, name, content) {
    this.path = join(directory, name)
    this.content = content
    writeFileSync(this.path, content)
  }

  afterCreate() {
    return this.runHook('Write', { type: 'create', content: this.content, structuredPatch: [] })
  }

  afterEdit(hunk) {
    return this.runHook('Edit', { structuredPatch: [hunk] })
  }

  runHook(toolName, toolResponse) {
    const payload = { tool_name: toolName, tool_input: { file_path: this.path }, tool_response: toolResponse }
    return spawnSync(HOOK, { input: JSON.stringify(payload), encoding: 'utf8' })
  }
}

describe('lint-edit hook', () => {
  const directory = mkdtempSync(join(tmpdir(), 'lint edit: '))
  const file = (name, content) => new EditedFile(directory, name, content)

  test('reports every line of a new file', () => {
    const { status, stderr } = file('new.md', 'Stop; wait.\n\nUtilize it.\n').afterCreate()
    assert.equal(status, MODEL_ALERT)
    assert.match(stderr, /new\.md:1:.*Semicolon/)
    assert.match(stderr, /new\.md:3:.*WordyPhrase/)
  })

  test('reports only the lines an edit added', () => {
    const { status, stderr } = file('old.md', 'Stop; wait.\n\nUtilize it.\n')
      .afterEdit({ newStart: 1, lines: [' Stop; wait.', ' ', '-Use it.', '+Utilize it.'] })
    assert.equal(status, MODEL_ALERT)
    assert.match(stderr, /old\.md:3:.*WordyPhrase/)
    assert.doesNotMatch(stderr, /Semicolon/)
  })

  test('stays silent when the alerts are on lines the edit left alone', () => {
    const { status, stderr } = file('untouched.md', 'Stop; wait.\n\nUse it.\n')
      .afterEdit({ newStart: 1, lines: [' Stop; wait.', ' ', '-Utilize it.', '+Use it.'] })
    assert.equal(status, PASSED)
    assert.equal(stderr, '')
  })

  test('ignores a file that is not Markdown', () => {
    const { status, stderr } = file('notes.txt', 'See "a.md"; utilize it.\n').afterCreate()
    assert.equal(status, PASSED)
    assert.equal(stderr, '')
  })

  test('shows the user a file the linter cannot read', () => {
    const { status, stderr } = file('invalid.md', '---\ndescription: a: b\n---\n').afterCreate()
    assert.equal(status, USER_ERROR)
    assert.match(stderr, /mapping values are not allowed/)
  })
})
