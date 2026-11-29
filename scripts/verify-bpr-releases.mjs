// verify-bpr-releases.mjs — validate public/bpr-android-releases.json and root bpr-android-releases.json
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SHA256_RE = /^[0-9a-f]{64}$/;
const COMMIT_SHA_RE = /^[0-9a-f]{7,40}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const TAG_RE = /^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const REQUIRED_APPS = ['app-clinician', 'app-patient'];

function isValidHttpsGithubUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://github.com/')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com';
  } catch {
    return false;
  }
}

function isValidIsoTimestamp(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value)) {
    return false;
  }
  return !Number.isNaN(Date.parse(value));
}

export function verifyBprReleasesObject(doc) {
  const errors = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return ['Document must be a JSON object'];
  }

  if (doc.schemaVersion !== '1.0.0') errors.push(`schemaVersion must be "1.0.0", got ${JSON.stringify(doc.schemaVersion)}`);
  if (doc.suite !== 'brainsait-clinical-android') errors.push(`suite must be "brainsait-clinical-android", got ${JSON.stringify(doc.suite)}`);
  if (doc.fhirVersion !== '4.0.1') errors.push(`fhirVersion must be "4.0.1", got ${JSON.stringify(doc.fhirVersion)}`);
  if (doc.nphiesProfile !== 'ksa/nphies-fs') errors.push(`nphiesProfile must be "ksa/nphies-fs", got ${JSON.stringify(doc.nphiesProfile)}`);
  if (typeof doc.repository !== 'string' || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(doc.repository)) {
    errors.push(`repository must be owner/name, got ${JSON.stringify(doc.repository)}`);
  }
  if (!isValidHttpsGithubUrl(doc.repositoryUrl)) {
    errors.push(`repositoryUrl must be an https://github.com/ URL, got ${JSON.stringify(doc.repositoryUrl)}`);
  }
  if (typeof doc.trustAnchorUrl !== 'string' || !doc.trustAnchorUrl.startsWith('https://')) {
    errors.push(`trustAnchorUrl must be an https:// URL, got ${JSON.stringify(doc.trustAnchorUrl)}`);
  }

  const latest = doc.latest;
  if (!latest || typeof latest !== 'object') {
    errors.push('latest must be an object');
  } else {
    if (typeof latest.tag !== 'string' || !TAG_RE.test(latest.tag)) {
      errors.push(`latest.tag must match vX.Y.Z, got ${JSON.stringify(latest.tag)}`);
    }
    if (typeof latest.version !== 'string' || !SEMVER_RE.test(latest.version)) {
      errors.push(`latest.version must match X.Y.Z, got ${JSON.stringify(latest.version)}`);
    }
    if (typeof latest.tag === 'string' && typeof latest.version === 'string' && latest.tag !== `v${latest.version}`) {
      errors.push(`latest.tag (${latest.tag}) must match "v" + latest.version (${latest.version})`);
    }
    if (typeof latest.commitSha !== 'string' || !COMMIT_SHA_RE.test(latest.commitSha)) {
      errors.push(`latest.commitSha must be 7-40 lowercase hex chars, got ${JSON.stringify(latest.commitSha)}`);
    }
    if (!isValidIsoTimestamp(latest.publishedAt)) {
      errors.push(`latest.publishedAt must be UTC ISO-8601, got ${JSON.stringify(latest.publishedAt)}`);
    }
    if (!isValidHttpsGithubUrl(latest.releaseUrl)) {
      errors.push(`latest.releaseUrl must be an https://github.com/ URL, got ${JSON.stringify(latest.releaseUrl)}`);
    }
  }

  if (!doc.apps || typeof doc.apps !== 'object' || Array.isArray(doc.apps)) {
    errors.push('apps must be an object keyed by app id');
  } else {
    for (const appId of REQUIRED_APPS) {
      const app = doc.apps[appId];
      if (!app || typeof app !== 'object') {
        errors.push(`apps.${appId} is missing`);
        continue;
      }
      if (app.id !== appId) errors.push(`apps.${appId}.id must equal "${appId}"`);
      if (app.module !== `:${appId}`) errors.push(`apps.${appId}.module must equal ":${appId}"`);
      if (typeof app.applicationId !== 'string' || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(app.applicationId)) {
        errors.push(`apps.${appId}.applicationId must be a valid Android package name`);
      }
      if (typeof app.titleEn !== 'string' || !app.titleEn.trim()) errors.push(`apps.${appId}.titleEn is required`);
      if (typeof app.titleAr !== 'string' || !app.titleAr.trim()) errors.push(`apps.${appId}.titleAr is required`);
      const artifact = app.artifact;
      if (!artifact || typeof artifact !== 'object') {
        errors.push(`apps.${appId}.artifact is missing`);
      } else {
        if (typeof artifact.name !== 'string' || !/\.(apk|aab)$/i.test(artifact.name)) {
          errors.push(`apps.${appId}.artifact.name must end with .apk or .aab`);
        }
        if (typeof artifact.sha256 !== 'string' || !SHA256_RE.test(artifact.sha256)) {
          errors.push(`apps.${appId}.artifact.sha256 must be 64 lowercase hex chars`);
        }
        if (!Number.isInteger(artifact.sizeBytes) || artifact.sizeBytes < 0) {
          errors.push(`apps.${appId}.artifact.sizeBytes must be a non-negative integer`);
        }
        if (!isValidHttpsGithubUrl(artifact.downloadUrl)) {
          errors.push(`apps.${appId}.artifact.downloadUrl must be an https://github.com/ URL`);
        }
      }
    }
  }

  if (!Array.isArray(doc.releases) || doc.releases.length === 0) {
    errors.push('releases must be a non-empty array');
  } else {
    const seenTags = new Set();
    for (const [idx, rel] of doc.releases.entries()) {
      if (!rel || typeof rel !== 'object') {
        errors.push(`releases[${idx}] must be an object`);
        continue;
      }
      if (typeof rel.tag !== 'string' || !TAG_RE.test(rel.tag)) {
        errors.push(`releases[${idx}].tag is invalid: ${JSON.stringify(rel.tag)}`);
      } else if (seenTags.has(rel.tag)) {
        errors.push(`releases contains duplicate tag ${rel.tag}`);
      } else {
        seenTags.add(rel.tag);
      }
      if (typeof rel.commitSha !== 'string' || !COMMIT_SHA_RE.test(rel.commitSha)) {
        errors.push(`releases[${idx}].commitSha is invalid`);
      }
      if (!isValidIsoTimestamp(rel.publishedAt)) {
        errors.push(`releases[${idx}].publishedAt is invalid`);
      }
      if (!isValidHttpsGithubUrl(rel.releaseUrl)) {
        errors.push(`releases[${idx}].releaseUrl is invalid`);
      }
      if (!rel.checksums || typeof rel.checksums !== 'object') {
        errors.push(`releases[${idx}].checksums is missing`);
      } else {
        for (const appId of REQUIRED_APPS) {
          if (typeof rel.checksums[appId] !== 'string' || !SHA256_RE.test(rel.checksums[appId])) {
            errors.push(`releases[${idx}].checksums.${appId} must be 64 lowercase hex chars`);
          }
        }
      }
    }
    if (latest && doc.releases[0]) {
      if (doc.releases[0].tag !== latest.tag) {
        errors.push(`releases[0].tag (${doc.releases[0].tag}) must match latest.tag (${latest.tag})`);
      }
      if (doc.releases[0].commitSha !== latest.commitSha) {
        errors.push(`releases[0].commitSha (${doc.releases[0].commitSha}) must match latest.commitSha (${latest.commitSha})`);
      }
      for (const appId of REQUIRED_APPS) {
        const appSha = doc.apps?.[appId]?.artifact?.sha256;
        const relSha = doc.releases[0]?.checksums?.[appId];
        if (appSha && relSha && appSha !== relSha) {
          errors.push(`releases[0].checksums.${appId} (${relSha}) must match apps.${appId}.artifact.sha256 (${appSha})`);
        }
      }
    }
  }

  return errors;
}

export function verifyBprReleaseFiles(rootDir) {
  const publicPath = join(rootDir, 'public', 'bpr-android-releases.json');
  const publishedPath = join(rootDir, 'bpr-android-releases.json');
  const errors = [];

  if (!existsSync(publicPath)) errors.push(`Missing ${publicPath}`);
  if (!existsSync(publishedPath)) errors.push(`Missing ${publishedPath}`);
  if (errors.length) return { ok: false, errors };

  const publicRaw = readFileSync(publicPath, 'utf8');
  const publishedRaw = readFileSync(publishedPath, 'utf8');
  if (publicRaw !== publishedRaw) {
    errors.push('public/bpr-android-releases.json and root bpr-android-releases.json differ (publish drift)');
  }

  let parsed;
  try {
    parsed = JSON.parse(publicRaw);
  } catch (err) {
    return { ok: false, errors: [...errors, `Invalid JSON in public/bpr-android-releases.json: ${err.message}`] };
  }

  errors.push(...verifyBprReleasesObject(parsed));
  return { ok: errors.length === 0, errors, data: parsed };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const defaultRoot = dirname(dirname(fileURLToPath(import.meta.url)));
  const rootFlagIdx = process.argv.indexOf('--root');
  const rootDir = rootFlagIdx !== -1 && process.argv[rootFlagIdx + 1]
    ? resolve(process.argv[rootFlagIdx + 1])
    : defaultRoot;

  const result = verifyBprReleaseFiles(rootDir);
  if (!result.ok) {
    for (const err of result.errors) console.error(`FAIL: ${err}`);
    process.exit(1);
  }
  const { latest, apps, releases } = result.data;
  console.log(
    `PASS: BPR Android releases verified (${latest.tag} @ ${latest.commitSha.slice(0, 12)}, ` +
    `${Object.keys(apps).length} apps, ${releases.length} release entry/entries).`
  );
}
