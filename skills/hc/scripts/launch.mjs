import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'

function command(binary, args) {
  let output
  try {
    output = execFileSync(binary, args, {
      encoding: 'utf8', timeout: 10000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch (error) {
    throw Error(`${binary} ${args[0]}: ${error.code ?? 'command failed'}`)
  }
  return JSON.parse(output)
}

const text = value => typeof value === 'string' && value.trim() !== '' && !value.includes('\0')

function locate({ spaces }, address) {
  const matches = []
  for (const space of spaces) {
    for (const tab of space.tabs) {
      for (const pane of tab.terminals) {
        if (pane.terminal === address) matches.push({ space, tab, pane })
      }
    }
  }
  if (matches.length !== 1) throw Error('Missing or ambiguous terminal in Herdr App')
  const [{ space, tab, pane }] = matches
  if (![null, ''].includes(space.machine) || ![space.id, tab.id, pane.pane].every(text)) {
    throw Error('No verified local pane')
  }
  return { space: space.id, tab: tab.id }
}

export function launch({ name, cwd, argv, task, background }, env = process.env, run = command) {
  const id = env.HC_TERMINAL_ID
  if (!text(id) || id.startsWith('-') || id.includes('/')) throw Error('A local HC_TERMINAL_ID is required')
  if (!text(name) || !/^[a-z0-9_-]{1,32}$/.test(name) || !isAbsolute(cwd) || !argv.length || !text(argv[0]) || (task !== undefined && !text(task))) {
    throw Error('Supply a Core-compatible name, absolute cwd and a program')
  }
  const core = args => run(env.HC_BIN_PATH || 'hc', args)
  const app = args => run(env.HERDR_APP_BIN_PATH || 'herdr-app', args)
  const caller = core(['get', id, '--json'])
  if (caller?.address !== id || caller.state !== 'live') throw Error('Cannot verify live caller')

  let space
  let reason = 'Background requested'
  if (!background) {
    try {
      const commands = app(['commands'])
      const args = commands.find(c => c.name === 'tab.new')?.args ?? []
      if (!['space', 'focus'].every(key => args.some(a => a.name === key))) throw Error('No support for unfocused tabs')
      const target = locate(app(['ls']), id)
      if (caller.labels?.['herdr.space'] !== target.space || caller.labels?.['herdr.tab'] !== target.tab) {
        throw Error('Core and App disagree about caller location')
      }
      space = target.space
    } catch (error) {
      reason = error.message
    }
  }

  // From this point on a terminal may exist, even if the command times out.
  let address
  try {
    if (!space) {
      const result = core(['run', '--bg', '--json', '--name', name, '--cwd', cwd, '--', ...argv, ...(task ? [task] : [])])
      address = result.address
      if (!text(address)) throw Error('Missing Core address')
      return { address, background: true, reason }
    }
    const options = { space, focus: false, name, folder: cwd, argv, task }
    const result = app(['do', 'tab.new', JSON.stringify(options)])
    address = result.terminal
    if (!text(address) || address === id || !text(result.tab)) throw Error('Missing new terminal or tab')
    const actual = locate(app(['ls']), address)
    if (actual.space !== space || actual.tab !== result.tab) throw Error('Unexpected terminal placement')
    return { address, ...actual }
  } catch (error) {
    throw Error(`Launch unconfirmed (${address || 'unknown address'}): ${error.message}. Inspect hc ls and herdr-app ls before retrying.`)
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: {
      name: { type: 'string' }, cwd: { type: 'string' }, task: { type: 'string' }, background: { type: 'boolean' },
    } })
    console.log(JSON.stringify(launch({ ...values, cwd: values.cwd ?? process.cwd(), argv: positionals })))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
