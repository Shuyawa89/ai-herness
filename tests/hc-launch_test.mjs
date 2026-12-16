import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolve } from 'node:path'
import { launch } from '../skills/hc/scripts/launch.mjs'

const job = { name: 'build', cwd: resolve('作業 folder'), argv: ['pi', '--approve'], task: 'a "quote"; $HOME' }
function fixture({ caller = 't1', bad, background = false } = {}) {
  const starts = []
  let reads = 0
  const run = (binary, args) => {
    if (binary === 'custom core' && args[0] === 'get') return {
      address: caller, state: bad === 'dead' ? 'exited' : 'live', labels: { 'herdr.space': bad === 'labels' ? 'B' : 'A', 'herdr.tab': 'parent' },
    }
    if (binary === 'custom core' && args[0] === 'run') {
      starts.push(args)
      return { address: 't3' }
    }
    assert.equal(binary, 'custom app')
    if (args[0] === 'commands') return [{ name: 'tab.new', args: (bad === 'old' ? ['space'] : ['space', 'focus']).map(name => ({ name })) }]
    if (args[0] === 'ls') {
      reads++
      const parent = { id: 'parent', terminals: [{ terminal: caller, pane: 'p1' }] }
      const child = { id: 'child', terminals: [{ terminal: 't2', pane: 'p2' }] }
      const tabs = [parent]
      if (bad === 'duplicate') tabs.push(parent)
      if (starts.length && bad !== 'wrong') tabs.push(child)
      return { spaces: [{ id: 'A', machine: null, active: false, tabs }, { id: reads === 1 ? 'B' : 'C', active: true, tabs: bad === 'wrong' ? [child] : [] }] }
    }
    assert.deepEqual(args.slice(0, 2), ['do', 'tab.new'])
    starts.push(JSON.parse(args[2]))
    if (bad === 'timeout') throw Error('timeout')
    return { tab: 'child', terminal: 't2' }
  }
  const env = { HC_TERMINAL_ID: caller, HC_BIN_PATH: 'custom core', HERDR_APP_BIN_PATH: 'custom app' }
  return { starts, start: () => launch({ ...job, background }, env, run) }
}

test('the immediate caller determines the destination even while selection changes', () => {
  for (const caller of ['t1', 't8']) {
    const f = fixture({ caller })
    assert.equal(f.start().address, 't2')
    assert.deepEqual(f.starts, [{ space: 'A', focus: false, name: job.name, folder: job.cwd, argv: job.argv, task: job.task }])
  }
})
test('unsafe display targets and hidden jobs use only Core', () => {
  for (const options of [{ bad: 'duplicate' }, { bad: 'labels' }, { bad: 'old' }, { background: true }]) {
    const f = fixture(options)
    assert.equal(f.start().address, 't3')
    assert.deepEqual(f.starts, [['run', '--bg', '--json', '--name', 'build', '--cwd', job.cwd, '--', ...job.argv, job.task]])
  }
})
test('unverified callers stop; uncertain launches never retry', () => {
  for (const bad of ['dead', 'timeout', 'wrong']) {
    const f = fixture({ bad })
    assert.throws(f.start)
    assert.equal(f.starts.length, bad === 'dead' ? 0 : 1)
  }
})
