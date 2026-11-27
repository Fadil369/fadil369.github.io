// update-bpr-android-release.mjs — safely update public/bpr-android-releases.json and root bpr-android-releases.json
// Accepts CLI flags or environment variables so GitHub Actions workflows never interpolate untrusted inputs into shell commands.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyBprReleasesObject } from './verify-bpr-releases.mjs';

const SHA256_RE = /^[0-9a-f]{64}$/i;
const COMMIT_SHA_RE = /^[0-9a-f]{7,40}$/i;
const VERSION_INPUT_RE = /^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
const MAX_RELEASE_HISTORY = 20;

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      out[key] = next;
      i += 1;
    } else {
      out[key] = 'true';
    }
  }
  return out;
}

function parseOptionalJson(raw, label) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'null' || trimmed === '{}') return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error(`${label} must decode to a JSON object`);
    }
    return parsed;
  } catch (err) {
    throw new Error(`Failed to parse ${label}: ${err.message}`);
  }
}

function matchAppId(entryKeyOrName) {
  const s = String(entryKeyOrName ?? '').toLowerCase();
  if (s.includes('app-clinician') || s.includes('clinician')) return 'app-clinician';
  if (s.includes('app-patient') || s.includes('patient')) return 'app-patient';
  return null;
}

function extractArtifactsFromManifest(manifest, repository, tag) {
  const found = {};
  if (!manifest || typeof manifest !== 'object') return found;

  // Shape A: manifest.artifacts = [{ name/file/path/module, sha256, size/sizeBytes/bytes, downloadUrl/url }]
  if (Array.isArray(manifest.artifacts)) {
    for (const item of manifest.artifacts) {
      if (!item || typeof item !== 'object') continue;
      const rawName = item.name || item.filename || item.file || (typeof item.path === 'string' ? item.path.split('/').pop() : '');
      const appId = matchAppId(item.id || item.app || item.module || rawName);
      if (!appId) continue;
      if (typeof item.sha256 !== 'string' || !SHA256_RE.test(item.sha256)) {
        throw new Error(`Invalid sha256 for ${appId} in manifest.artifacts`);
      }
      const artifactName = rawName && /\.(apk|aab)$/i.test(rawName) ? rawName.split('/').pop() : `${appId}-release.apk`;
      const rawSize = item.sizeBytes ?? item.size ?? item.bytes ?? 0;
      const sizeBytes = Number.isInteger(rawSize) && rawSize >= 0 ? rawSize : Number.parseInt(String(rawSize), 10) || 0;
      const downloadUrl = typeof item.downloadUrl === 'string' && item.downloadUrl.startsWith('https://github.com/')
        ? item.downloadUrl
        : typeof item.url === 'string' && item.url.startsWith('https://github.com/')
          ? item.url
          : `https://github.com/${repository}/releases/download/${tag}/${artifactName}`;
      found[appId] = {
        name: artifactName,
        sha256: item.sha256.toLowerCase(),
        sizeBytes,
        downloadUrl,
      };
    }
  }

  // Shape B: manifest.apps = { "app-clinician": { sha256, name, sizeBytes, downloadUrl } | { artifact: {...} } }
  if (manifest.apps && typeof manifest.apps === 'object' && !Array.isArray(manifest.apps)) {
    for (const [key, val] of Object.entries(manifest.apps)) {
      const appId = matchAppId(key);
      if (!appId || !val || typeof val !== 'object') continue;
      const src = val.artifact && typeof val.artifact === 'object' ? val.artifact : val;
      if (typeof src.sha256 !== 'string' || !SHA256_RE.test(src.sha256)) {
        throw new Error(`Invalid sha256 for ${appId} in manifest.apps`);
      }
      const artifactName = typeof src.name === 'string' && /\.(apk|aab)$/i.test(src.name)
        ? src.name.split('/').pop()
        : `${appId}-release.apk`;
      const rawSize = src.sizeBytes ?? src.size ?? src.bytes ?? 0;
      const sizeBytes = Number.isInteger(rawSize) && rawSize >= 0 ? rawSize : Number.parseInt(String(rawSize), 10) || 0;
      const downloadUrl = typeof src.downloadUrl === 'string' && src.downloadUrl.startsWith('https://github.com/')
        ? src.downloadUrl
        : `https://github.com/${repository}/releases/download/${tag}/${artifactName}`;
      found[appId] = {
        name: artifactName,
        sha256: src.sha256.toLowerCase(),
        sizeBytes,
        downloadUrl,
      };
    }
  }

  // Shape C: manifest.checksums = { "app-clinician": "<sha256>", "app-patient": "<sha256>" }
  if (manifest.checksums && typeof manifest.checksums === 'object' && !Array.isArray(manifest.checksums)) {
    for (const [key, sha] of Object.entries(manifest.checksums)) {
      const appId = matchAppId(key);
      if (!appId || found[appId]) continue;
      if (typeof sha !== 'string' || !SHA256_RE.test(sha)) {
        throw new Error(`Invalid sha256 for ${appId} in manifest.checksums`);
      }
      const artifactName = `${appId}-release.apk`;
      found[appId] = {
        name: artifactName,
        sha256: sha.toLowerCase(),
        sizeBytes: 0,
        downloadUrl: `https://github.com/${repository}/releases/download/${tag}/${artifactName}`,
      };
    }
  }

  return found;
}

export function normalizeReleaseInput(rawInput, defaultRepository = 'Fadil369/brainsait-clinical-android') {
  const payload = rawInput.dispatchPayload && typeof rawInput.dispatchPayload === 'object'
    ? rawInput.dispatchPayload
    : {};
  const nestedManifest = payload.manifest && typeof payload.manifest === 'object'
    ? payload.manifest
    : typeof payload.manifest_json === 'string'
      ? parseOptionalJson(payload.manifest_json, 'client_payload.manifest_json')
      : null;
  const explicitManifest = rawInput.manifest && typeof rawInput.manifest === 'object'
    ? rawInput.manifest
    : nestedManifest;

  const rawVersion = rawInput.version || payload.version || payload.tag || explicitManifest?.version || explicitManifest?.tag || '';
  const versionMatch = String(rawVersion).trim().match(VERSION_INPUT_RE);
  if (!versionMatch) {
    throw new Error(`Invalid or missing release version/tag: ${JSON.stringify(rawVersion)} (expected vX.Y.Z or X.Y.Z)`);
  }
  const version = versionMatch[1];
  const tag = `v${version}`;

  const rawSha = rawInput.commitSha || payload.commit_sha || payload.commitSha || payload.git_sha || payload.gitSha || payload.sha || explicitManifest?.commit_sha || explicitManifest?.commitSha || explicitManifest?.git_sha || explicitManifest?.sha || '';
  const trimmedSha = String(rawSha).trim();
  if (!COMMIT_SHA_RE.test(trimmedSha)) {
    throw new Error(`Invalid or missing commit SHA: ${JSON.stringify(rawSha)} (expected 7-40 hex chars)`);
  }
  const commitSha = trimmedSha.toLowerCase();

  const repository = payload.repository || explicitManifest?.repository || defaultRepository;
  if (typeof repository !== 'string' || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
    throw new Error(`Invalid repository identifier: ${JSON.stringify(repository)}`);
  }

  const candidateUrl = String(
    rawInput.releaseUrl || payload.release_url || payload.releaseUrl || explicitManifest?.release_url || explicitManifest?.releaseUrl || ''
  ).trim();
  const releaseUrl = candidateUrl || `https://github.com/${repository}/releases/tag/${tag}`;
  let parsedUrl;
  try {
    parsedUrl = new URL(releaseUrl);
  } catch {
    throw new Error(`Invalid releaseUrl: ${JSON.stringify(releaseUrl)}`);
  }
  if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== 'github.com') {
    throw new Error(`releaseUrl must be hosted on https://github.com/, got ${JSON.stringify(releaseUrl)}`);
  }

  const rawTimestamp = String(
    rawInput.publishedAt || payload.published_at || payload.publishedAt || payload.timestamp || explicitManifest?.published_at || explicitManifest?.publishedAt || explicitManifest?.timestamp || new Date().toISOString()
  ).trim();
  const parsedTime = Date.parse(rawTimestamp);
  if (Number.isNaN(parsedTime)) {
    throw new Error(`Invalid publishedAt timestamp: ${JSON.stringify(rawTimestamp)}`);
  }
  const publishedAt = new Date(parsedTime).toISOString().replace(/\.\d{3}Z$/, 'Z');

  const mergedManifestSource = {
    ...(payload || {}),
    ...(explicitManifest || {}),
  };
  const artifacts = extractArtifactsFromManifest(mergedManifestSource, repository, tag);
  const provenanceStatus = rawInput.provenanceStatus
    || payload.provenance_status
    || payload.provenanceStatus
    || explicitManifest?.provenanceStatus
    || (Object.keys(artifacts).length === 2 ? 'verified-manifest' : 'metadata-synced');

  return {
    tag,
    version,
    commitSha,
    repository,
    releaseUrl,
    publishedAt,
    provenanceStatus,
    artifacts,
  };
}

export function applyReleaseUpdate(existingDoc, normalized) {
  const next = structuredClone(existingDoc);
  next.repository = normalized.repository;
  next.repositoryUrl = `https://github.com/${normalized.repository}`;
  next.latest = {
    tag: normalized.tag,
    version: normalized.version,
    commitSha: normalized.commitSha,
    publishedAt: normalized.publishedAt,
    releaseUrl: normalized.releaseUrl,
    provenanceStatus: normalized.provenanceStatus,
  };

  for (const appId of ['app-clinician', 'app-patient']) {
    const currentArtifact = next.apps[appId].artifact;
    const incoming = normalized.artifacts[appId];
    if (incoming) {
      next.apps[appId].artifact = { ...incoming };
    } else {
      const artifactName = currentArtifact?.name || `${appId}-release.apk`;
      next.apps[appId].artifact = {
        name: artifactName,
        sha256: currentArtifact.sha256,
        sizeBytes: currentArtifact.sizeBytes ?? 0,
        downloadUrl: `https://github.com/${normalized.repository}/releases/download/${normalized.tag}/${artifactName}`,
      };
    }
  }

  const releaseEntry = {
    tag: normalized.tag,
    version: normalized.version,
    commitSha: normalized.commitSha,
    publishedAt: normalized.publishedAt,
    releaseUrl: normalized.releaseUrl,
    provenanceStatus: normalized.provenanceStatus,
    checksums: {
      'app-clinician': next.apps['app-clinician'].artifact.sha256,
      'app-patient': next.apps['app-patient'].artifact.sha256,
    },
  };

  const remaining = (Array.isArray(next.releases) ? next.releases : []).filter((r) => r.tag !== normalized.tag);
  next.releases = [releaseEntry, ...remaining].slice(0, MAX_RELEASE_HISTORY);

  const errors = verifyBprReleasesObject(next);
  if (errors.length) {
    throw new Error(`Updated release document failed schema validation:\n- ${errors.join('\n- ')}`);
  }
  return next;
}

export function updateBprAndroidReleaseFiles(rootDir, rawInput) {
  const publicPath = join(rootDir, 'public', 'bpr-android-releases.json');
  const publishedPath = join(rootDir, 'bpr-android-releases.json');
  const existing = JSON.parse(readFileSync(publicPath, 'utf8'));
  const normalized = normalizeReleaseInput(rawInput, existing.repository);
  const updated = applyReleaseUpdate(existing, normalized);
  const serialized = `${JSON.stringify(updated, null, 2)}\n`;

  mkdirSync(dirname(publicPath), { recursive: true });
  writeFileSync(publicPath, serialized, 'utf8');
  writeFileSync(publishedPath, serialized, 'utf8');
  return updated;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  const defaultRoot = dirname(dirname(fileURLToPath(import.meta.url)));
  const rootDir = args.root ? resolve(args.root) : defaultRoot;

  const dispatchPayload = args['payload-file']
    ? parseOptionalJson(readFileSync(resolve(args['payload-file']), 'utf8'), 'payload-file')
    : parseOptionalJson(process.env.DISPATCH_PAYLOAD_JSON, 'DISPATCH_PAYLOAD_JSON');

  const manifest = args['manifest-file']
    ? parseOptionalJson(readFileSync(resolve(args['manifest-file']), 'utf8'), 'manifest-file')
    : parseOptionalJson(args['manifest-json'] ?? process.env.INPUT_MANIFEST_JSON ?? process.env.RELEASE_MANIFEST_JSON, 'manifest_json');

  const updated = updateBprAndroidReleaseFiles(rootDir, {
    version: args.version ?? process.env.INPUT_VERSION ?? process.env.RELEASE_VERSION,
    commitSha: args['commit-sha'] ?? process.env.INPUT_COMMIT_SHA ?? process.env.RELEASE_COMMIT_SHA,
    releaseUrl: args['release-url'] ?? process.env.INPUT_RELEASE_URL ?? process.env.RELEASE_URL,
    publishedAt: args['published-at'] ?? process.env.RELEASE_PUBLISHED_AT,
    manifest,
    dispatchPayload,
  });

  console.log(
    `Updated BPR Android release metadata -> ${updated.latest.tag} (${updated.latest.commitSha.slice(0, 12)})`
  );
}
