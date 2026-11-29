function readPlan() {
  const { closeSync, constants, fstatSync, openSync, readSync, realpathSync, statSync } = require("node:fs");
  const file = process.argv[1];
  const limit = 512 * 1024;
  let fd;
  try {
    if (!file || realpathSync(file) !== file) throw new Error();
    fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
    const opened = fstatSync(fd, { bigint: true });
    if (!opened.isFile() || opened.size > BigInt(limit)) throw new Error();
    const bytes = Buffer.alloc(limit + 1);
    let length = 0;
    while (length < bytes.length) {
      const count = readSync(fd, bytes, length, bytes.length - length, null);
      if (!count) break;
      length += count;
    }
    // Check the path again before publishing bytes from the opened file.
    if (length > limit || realpathSync(file) !== file) throw new Error();
    const current = statSync(file, { bigint: true });
    if (opened.dev !== current.dev || opened.ino !== current.ino) throw new Error();
    process.stdout.write(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, length)));
  } catch {
    process.exitCode = 1;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

// Herdr's file API follows symlinks. Run this fixed program with the path as data.
export const READ_PLAN_SOURCE = `(${readPlan.toString()})()`;
