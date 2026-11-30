import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const repository = fileURLToPath(new URL('../', import.meta.url));
const media = JSON.parse(await readFile(new URL('./media-manifest.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(await readFile(new URL('../media-archive/manifest.json', import.meta.url), 'utf8'));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const blobHash = bytes => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

function mediaPath(value) {
  assert.ok(/^public\/[a-zA-Z0-9_./-]+$/.test(value) && !value.split('/').includes('..'), 'Invalid media path');
  return path.join(repository, value);
}

const expected = new Map(media.files.map(entry => {
  mediaPath(entry.path);
  assert.ok(Number.isSafeInteger(entry.size) && entry.size >= 0 && /^[a-f0-9]{40}$/.test(entry.sha), 'Invalid media entry');
  return [entry.path, entry];
}));
assert.equal(expected.size, media.files.length, 'Duplicate media entry');
assert.equal(manifest.fileCount, expected.size, 'Media count mismatch');
assert.equal(manifest.format, 'ustar+gzip', 'Unsupported media archive');
assert.ok(Number.isSafeInteger(manifest.size) && manifest.size > 0 && /^[a-f0-9]{64}$/.test(manifest.sha256), 'Invalid archive metadata');

const buffers = [];
const names = new Set();
for (const part of manifest.parts) {
  assert.ok(/^media-archive\/portfolio-media\.tar\.gz\.part-\d{4}$/.test(part.path) && !names.has(part.path), 'Invalid media part path');
  names.add(part.path);
  assert.ok(Number.isSafeInteger(part.size) && part.size > 0 && part.size <= 100000, 'Invalid media part size');
  const bytes = await readFile(path.join(repository, part.path));
  assert.equal(bytes.length, part.size, `Media part size mismatch: ${part.path}`);
  assert.equal(sha256(bytes), part.sha256, `Media part checksum mismatch: ${part.path}`);
  buffers.push(bytes);
}
const archive = Buffer.concat(buffers);
assert.equal(archive.length, manifest.size, 'Archive size mismatch');
assert.equal(sha256(archive), manifest.sha256, 'Archive checksum mismatch');

// Only the expected regular files may be extracted, including when a manifest is edited.
const tar = gunzipSync(archive);
const decoded = new Set();
const stringAt = (header, start, length) => header.subarray(start, start + length).toString('utf8').split('\0', 1)[0];
let offset = 0;
while (offset + 512 <= tar.length) {
  const header = tar.subarray(offset, offset + 512);
  if (header.every(byte => byte === 0)) break;
  const name = stringAt(header, 0, 100);
  const prefix = stringAt(header, 345, 155);
  assert.equal(prefix, '', 'Archive prefixes are unsupported');
  mediaPath(name);
  assert.ok(header[156] === 0 || header[156] === 48, 'Archive must contain regular files only');
  assert.equal(stringAt(header, 157, 100), '', 'Archive links are unsupported');
  assert.equal(stringAt(header, 257, 6), 'ustar', 'Unsupported tar format');
  const checksum = Number.parseInt(stringAt(header, 148, 8).trim(), 8);
  let actualChecksum = 0;
  for (let index = 0; index < 512; index++) actualChecksum += index >= 148 && index < 156 ? 32 : header[index];
  assert.equal(checksum, actualChecksum, `Tar header checksum mismatch: ${name}`);
  const size = Number.parseInt(stringAt(header, 124, 12).trim(), 8);
  const entry = expected.get(name);
  assert.ok(entry && !decoded.has(name), `Unexpected or duplicate archive member: ${name}`);
  assert.equal(size, entry.size, `Tar size mismatch: ${name}`);
  const bytes = tar.subarray(offset + 512, offset + 512 + size);
  assert.equal(blobHash(bytes), entry.sha, `Tar contents mismatch: ${name}`);
  decoded.add(name);
  offset += 512 + Math.ceil(size / 512) * 512;
}
assert.equal(decoded.size, expected.size, 'Archive is missing expected files');
assert.ok(tar.subarray(offset).every(byte => byte === 0), 'Unexpected tar trailing data');

let alreadyRestored = true;
for (const entry of media.files) {
  try {
    const bytes = await readFile(mediaPath(entry.path));
    if (bytes.length !== entry.size || blobHash(bytes) !== entry.sha) {
      alreadyRestored = false;
      break;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    alreadyRestored = false;
    break;
  }
}

if (alreadyRestored) {
  console.log(`Verified ${media.files.length} existing original media files.`);
} else {
const temporary = await mkdtemp(path.join(tmpdir(), 'portfolio-media-'));
const archivePath = path.join(temporary, 'portfolio-media.tar.gz');
try {
  await writeFile(archivePath, archive);
  const extraction = spawnSync('tar', ['-xzf', archivePath, '-C', repository], { encoding: 'utf8', windowsHide: true });
  if (extraction.error) throw extraction.error;
  assert.equal(extraction.status, 0, extraction.stderr || 'Unable to restore media with system tar');
  for (const entry of media.files) {
    const bytes = await readFile(mediaPath(entry.path));
    assert.equal(bytes.length, entry.size, `Restored size mismatch: ${entry.path}`);
    assert.equal(blobHash(bytes), entry.sha, `Restored Git blob mismatch: ${entry.path}`);
  }
  console.log(`Restored and verified ${media.files.length} original media files from ${manifest.parts.length} repository parts.`);
} finally {
  await unlink(archivePath).catch(error => { if (error.code !== 'ENOENT') throw error; });
  await rmdir(temporary);
}
}
