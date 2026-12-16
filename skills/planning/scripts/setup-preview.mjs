import { execFileSync } from 'node:child_process'
import { accessSync, constants, copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const APP_MOD = 'workflow-plan-preview'
const source = fileURLToPath(new URL(`../herdr-app/mods/${APP_MOD}/`, import.meta.url))
const files = ['main.js', 'read-plan.js', 'mod.json']
const appBinary = process.env.HERDR_APP_BIN_PATH || 'herdr-app'

export function appHome() {
  return process.env.HERDR_APP_HOME || join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'herdr-app')
}

function checkMod(directory) {
  execFileSync(appBinary, ['check', directory], { timeout: 10000, windowsHide: true })
}

export function verifyPreview(home = appHome(), { allowLegacy = false } = {}) {
  const mod = join(home, 'mods', APP_MOD)
  const update = 'Run setup-preview.mjs --update.'
  if (!lstatSync(mod, { throwIfNoEntry: false })) throw Error(`${APP_MOD} is not installed. Run setup-preview.mjs.`)
  // Keep previously installed, self-contained previews usable until an explicit update.
  if (allowLegacy && !lstatSync(join(mod, 'runtime.js'), { throwIfNoEntry: false }) &&
      files.every(file => lstatSync(join(mod, file), { throwIfNoEntry: false })?.isFile()) &&
      !readFileSync(join(mod, 'main.js'), 'utf8').includes('./runtime.js')) return mod
  let runtime
  try {
    for (const file of files) {
      if (!readFileSync(join(mod, file)).equals(readFileSync(join(source, file)))) throw Error()
    }
    runtime = JSON.parse(/^export const NODE = (.+);\s*$/.exec(readFileSync(join(mod, 'runtime.js'), 'utf8'))[1])
  } catch {
    throw Error(`Preview files are missing, modified or outdated. ${update}`)
  }
  try {
    if (!isAbsolute(runtime) || !lstatSync(runtime).isFile()) throw Error()
    accessSync(runtime, constants.X_OK)
  } catch {
    throw Error(`Preview Node.js executable is unavailable. ${update}`)
  }
  return mod
}

export function installPreview(home, update, check = checkMod) {
  if (!isAbsolute(home)) throw Error('Use an absolute Herdr App home')
  const mods = join(home, 'mods')
  const target = join(mods, APP_MOD)
  mkdirSync(mods, { recursive: true })
  const existing = lstatSync(target, { throwIfNoEntry: false })
  if (existing && (!update || !existing.isDirectory())) throw Error('Existing mod preserved. Inspect it before using --update on a directory.')
  const staging = mkdtempSync(join(home, '.preview-'))
  const staged = join(staging, APP_MOD)
  let backup
  try {
    mkdirSync(staged)
    for (const file of files) copyFileSync(join(source, file), join(staged, file))
    writeFileSync(join(staged, 'runtime.js'), `export const NODE = ${JSON.stringify(realpathSync(process.execPath))};\n`)
    check(staged)
    if (existing) {
      backup = join(mkdtempSync(join(home, 'preview-backup-')), APP_MOD)
      renameSync(target, backup)
    }
    try {
      renameSync(staged, target)
    } catch (error) {
      if (backup) renameSync(backup, target)
      throw error
    }
    return { target, backup }
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [, , flag] = process.argv
    if (process.argv.length > 3 || ![undefined, '--check', '--update'].includes(flag)) throw Error('Usage: node setup-preview.mjs [--check | --update]')
    if (flag === '--check') {
      const mod = verifyPreview()
      checkMod(mod)
      console.log(`Checked ${mod}`)
    } else {
      console.log(installPreview(appHome(), flag === '--update'))
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
