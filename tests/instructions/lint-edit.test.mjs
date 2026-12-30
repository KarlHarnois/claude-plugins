import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const HOOK = fileURLToPath(new URL('../../plugins/instructions/hooks/lint-edit.sh', import.meta.url))
const FIXTURES = new URL('./fixtures/', import.meta.url)
const STUB_NIX_DIRECTORY = fileURLToPath(new URL('bin', FIXTURES))
const PASSED = 0
const USER_ERROR = 1
const MODEL_ALERT = 2

class EditedFile {
  constructor(fixture, environment = {}) {
    this.path = fileURLToPath(new URL(fixture, FIXTURES))
    this.environment = environment
  }

  afterCreate() {
    const content = readFileSync(this.path, 'utf8')
    return this.runHook('Write', { type: 'create', content, structuredPatch: [] })
  }

  afterEdit(hunk) {
    return this.runHook('Edit', { structuredPatch: [hunk] })
  }

  runHook(toolName, toolResponse) {
    const payload = { tool_name: toolName, tool_input: { file_path: this.path }, tool_response: toolResponse }
    return spawnSync(HOOK, {
      input: JSON.stringify(payload),
      encoding: 'utf8',
      env: { ...process.env, ...this.environment },
    })
  }
}

describe('lint-edit hook', () => {
  test('reports every line of a new file', () => {
    const { status, stderr } = new EditedFile('hook/edited.md').afterCreate()
    assert.equal(status, MODEL_ALERT)
    assert.match(stderr, /edited\.md:1:.*Semicolon/)
    assert.match(stderr, /edited\.md:3:.*WordyPhrase/)
  })

  test('reports only the lines an edit added', () => {
    const { status, stderr } = new EditedFile('hook/edited.md')
      .afterEdit({ newStart: 1, lines: [' Stop; wait.', ' ', '-Use it.', '+Utilize it.'] })
    assert.equal(status, MODEL_ALERT)
    assert.match(stderr, /edited\.md:3:.*WordyPhrase/)
    assert.doesNotMatch(stderr, /Semicolon/)
  })

  test('stays silent when the alerts are on lines the edit left alone', () => {
    const { status, stderr } = new EditedFile('hook/edited.md')
      .afterEdit({ newStart: 1, lines: [' Stop; wait.', '+', ' Utilize it.'] })
    assert.equal(status, PASSED)
    assert.equal(stderr, '')
  })

  test('ignores a file that is not Markdown', () => {
    const { status, stderr } = new EditedFile('hook/notes.txt').afterCreate()
    assert.equal(status, PASSED)
    assert.equal(stderr, '')
  })

  test('shows the user a file the linter cannot read', () => {
    const { status, stderr } = new EditedFile('invalid/FrontMatter.md').afterCreate()
    assert.equal(status, USER_ERROR)
    assert.notEqual(stderr, '')
  })

  test('shows the user a linter that cannot start', () => {
    const { status, stderr } = new EditedFile('hook/edited.md', { PATH: `${STUB_NIX_DIRECTORY}:${process.env.PATH}` }).afterCreate()
    assert.equal(status, USER_ERROR)
    assert.notEqual(stderr, '')
  })
})
