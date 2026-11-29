import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { verifyBprReleaseFiles, verifyBprReleasesObject } from './verify-bpr-releases.mjs';
import { updateBprAndroidReleaseFiles } from './update-bpr-android-release.mjs';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const shaClinician = '1111111111111111111111111111111111111111111111111111111111111111';
const shaPatient = '2222222222222222222222222222222222222222222222222222222222222222';
const commitA = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4';
const commitB = 'f0e1d2c3b4a5968778695a4b3c2d1e0ff0e1d2c3';

function makeTempFixture() {
  const dir = mkdtempSync(join(tmpdir(), 'bpr-android-release-'));
  mkdirSync(join(dir, 'public'), { recursive: true });
  const seed = readFileSync(join(repoRoot, 'public', 'bpr-android-releases.json'), 'utf8');
  writeFileSync(join(dir, 'public', 'bpr-android-releases.json'), seed);
  writeFileSync(join(dir, 'bpr-android-releases.json'), seed);
  return dir;
}

test('repository BPR Android release metadata passes verification and sync check', () => {
  const res = verifyBprReleaseFiles(repoRoot);
  assert.equal(res.ok, true, res.errors.join('\n'));
  assert.equal(res.data.suite, 'brainsait-clinical-android');
  assert.equal(res.data.fhirVersion, '4.0.1');
  assert.equal(res.data.nphiesProfile, 'ksa/nphies-fs');
  assert.ok(res.data.apps['app-clinician']);
  assert.ok(res.data.apps['app-patient']);
});

test('updates release metadata from workflow_dispatch inputs and artifact manifest array', () => {
  const dir = makeTempFixture();
  try {
    const updated = updateBprAndroidReleaseFiles(dir, {
      version: '0.2.0',
      commitSha: commitA,
      releaseUrl: 'https://github.com/Fadil369/brainsait-clinical-android/releases/tag/v0.2.0',
      publishedAt: '2026-11-27T19:30:00Z',
      manifest: {
        version: 'v0.2.0',
        git_sha: commitA,
        timestamp: '2026-11-27T19:30:00Z',
        artifacts: [
          {
            module: ':app-clinician',
            name: 'app-clinician-v0.2.0.apk',
            sha256: shaClinician,
            size: 14582912,
          },
          {
            module: ':app-patient',
            name: 'app-patient-v0.2.0.apk',
            sha256: shaPatient,
            size: 12910592,
          },
        ],
      },
    });

    assert.equal(updated.latest.tag, 'v0.2.0');
    assert.equal(updated.latest.version, '0.2.0');
    assert.equal(updated.latest.commitSha, commitA);
    assert.equal(updated.latest.provenanceStatus, 'verified-manifest');
    assert.equal(updated.apps['app-clinician'].artifact.sha256, shaClinician);
    assert.equal(updated.apps['app-clinician'].artifact.sizeBytes, 14582912);
    assert.equal(updated.apps['app-patient'].artifact.sha256, shaPatient);
    assert.equal(updated.releases[0].tag, 'v0.2.0');

    const check = verifyBprReleaseFiles(dir);
    assert.equal(check.ok, true, check.errors.join('\n'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI supports repository_dispatch client_payload via environment variables without shell interpolation', () => {
  const dir = makeTempFixture();
  try {
    const scriptPath = join(repoRoot, 'scripts', 'update-bpr-android-release.mjs');
    const payload = {
      version: 'v0.3.1',
      commit_sha: commitB,
      release_url: 'https://github.com/Fadil369/brainsait-clinical-android/releases/tag/v0.3.1',
      timestamp: '2026-11-27T20:00:00Z',
      artifacts: [
        { name: 'app-clinician-debug.apk', sha256: shaClinician, bytes: 8123456 },
        { name: 'app-patient-debug.apk', sha256: shaPatient, bytes: 7654321 },
      ],
    };

    const proc = spawnSync(process.execPath, [scriptPath, '--root', dir], {
      env: { ...process.env, DISPATCH_PAYLOAD_JSON: JSON.stringify(payload) },
      encoding: 'utf8',
    });
    assert.equal(proc.status, 0, proc.stderr || proc.stdout);

    const check = verifyBprReleaseFiles(dir);
    assert.equal(check.ok, true, check.errors.join('\n'));
    assert.equal(check.data.latest.tag, 'v0.3.1');
    assert.equal(check.data.latest.commitSha, commitB);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects invalid inputs, drift, and tampered checksums', () => {
  const dir = makeTempFixture();
  try {
    assert.throws(
      () => updateBprAndroidReleaseFiles(dir, { version: '0.2.0; rm -rf /', commitSha: commitA }),
      /Invalid or missing release version/
    );
    assert.throws(
      () => updateBprAndroidReleaseFiles(dir, { version: '0.2.0', commitSha: 'not-a-hex-sha!' }),
      /Invalid or missing commit SHA/
    );
    assert.throws(
      () => updateBprAndroidReleaseFiles(dir, {
        version: '0.2.0',
        commitSha: commitA,
        releaseUrl: 'javascript:alert(1)',
      }),
      /Invalid releaseUrl|releaseUrl must be hosted/
    );

    const doc = JSON.parse(readFileSync(join(dir, 'public', 'bpr-android-releases.json'), 'utf8'));
    doc.apps['app-clinician'].artifact.sha256 = 'bad-sha';
    const errs = verifyBprReleasesObject(doc);
    assert.ok(errs.some((e) => e.includes('app-clinician.artifact.sha256')));

    writeFileSync(join(dir, 'bpr-android-releases.json'), '{}\n');
    const drift = verifyBprReleaseFiles(dir);
    assert.equal(drift.ok, false);
    assert.ok(drift.errors.some((e) => e.includes('publish drift')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
