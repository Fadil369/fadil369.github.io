import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const HF_URL = 'https://huggingface.co/datasets/Fadil369/arrested-knowledge-paradox';
const ZENODO_DOI = '10.5281/zenodo.25166005';
const ORCID_ID = '0009-0003-7485-3575';

const RESEARCH_FILES = [
  'arrested-knowledge-paradox-paper-ar.pdf',
  'sovereign-transformation-whitepaper-ar.pdf',
  'arrested-knowledge-paradox-chapter-ar.pdf',
  'citation.bib',
  'CITATION.cff',
  'release_bundle.json',
];

const PDF_FILES = RESEARCH_FILES.filter((name) => name.endsWith('.pdf'));

const RESEARCH_I18N_KEYS = [
  'nav_research',
  'hero_cta_research',
  'rs_badge',
  'rs_title',
  'rs_lead',
  'rs_copy_bib',
  'rs_copy_apa',
  'rs_direct_pdfs',
  'rs_ed_paper',
  'rs_ed_whitepaper',
  'rs_ed_chapter',
  'rs_gii_heading',
  'rs_gii_note',
  'rs_roots_title',
  'rs_riyadh_title',
  'rs_stcl_title',
];

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('research release PDFs and metadata exist in public/assets/research and assets/research', () => {
  for (const baseDir of ['public/assets/research', 'assets/research']) {
    for (const file of RESEARCH_FILES) {
      const fullPath = path.join(ROOT, baseDir, file);
      assert.equal(fs.existsSync(fullPath), true, `Missing ${baseDir}/${file}`);
    }
    for (const pdf of PDF_FILES) {
      const fullPath = path.join(ROOT, baseDir, pdf);
      const buf = fs.readFileSync(fullPath);
      assert.ok(buf.byteLength > 20 * 1024, `${baseDir}/${pdf} too small: ${buf.byteLength} bytes`);
      assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-', `${baseDir}/${pdf} missing %PDF- header`);
    }
  }

  for (const metaFile of ['citation.bib', 'CITATION.cff', 'release_bundle.json']) {
    const content = readText(path.join('assets/research', metaFile));
    assert.ok(content.includes(ZENODO_DOI), `${metaFile} missing DOI ${ZENODO_DOI}`);
    assert.ok(content.includes(ORCID_ID), `${metaFile} missing ORCID ${ORCID_ID}`);
  }
});

test('all main landing routes and bilab showcase verified release links and #research-stcl anchor', () => {
  for (const pagePath of ['index.html', 'home/index.html', 'ar/index.html', 'bilab/index.html']) {
    const html = readText(pagePath);
    assert.ok(html.includes(HF_URL), `${pagePath} missing Hugging Face dataset link`);
    assert.ok(html.includes(ZENODO_DOI), `${pagePath} missing Zenodo DOI ${ZENODO_DOI}`);
    assert.ok(html.includes(ORCID_ID), `${pagePath} missing ORCID ${ORCID_ID}`);
    assert.ok(html.includes('#research-stcl'), `${pagePath} missing #research-stcl link or section`);
  }
});

test('bilab/index.html links all 3 open-access PDFs and wires trilingual STCL research studio', () => {
  const html = readText('bilab/index.html');
  for (const pdf of PDF_FILES) {
    assert.ok(html.includes(`/assets/research/${pdf}`), `bilab/index.html missing /assets/research/${pdf}`);
  }
  assert.ok(html.includes('renderResearchStudio()'), 'bilab/index.html missing renderResearchStudio() invocation');
  assert.ok(html.includes('id="researchEditionTabs"'), 'bilab/index.html missing #researchEditionTabs');
  assert.ok(html.includes('id="riyadhClusterTabs"'), 'bilab/index.html missing #riyadhClusterTabs');
  assert.ok(html.includes('id="copyResearchBibBtn"'), 'bilab/index.html missing #copyResearchBibBtn');
  assert.ok(html.includes('id="copyResearchApaBtn"'), 'bilab/index.html missing #copyResearchApaBtn');

  const arStart = html.indexOf('Object.assign(I18N.ar,');
  const enStart = html.indexOf('Object.assign(I18N.en,');
  const amStart = html.indexOf('I18N.am = Object.assign');
  const amEnd = html.indexOf('\n    });', amStart);
  assert.ok(arStart > 0 && enStart > arStart && amStart > enStart && amEnd > amStart, 'Unable to locate I18N blocks');

  const arBlock = html.slice(arStart, enStart);
  const enBlock = html.slice(enStart, amStart);
  const amBlock = html.slice(amStart, amEnd);

  for (const key of RESEARCH_I18N_KEYS) {
    assert.ok(arBlock.includes(`${key}:`), `I18N.ar missing ${key}`);
    assert.ok(enBlock.includes(`${key}:`), `I18N.en missing ${key}`);
    assert.ok(amBlock.includes(`${key}:`), `I18N.am missing ${key}`);
  }
});

test('BPR research snapshot includes newly published Zenodo DOI and Hugging Face release', () => {
  for (const jsonPath of [
    'public/assets/bpr-data/research/SA-PHY-000003.json',
    'assets/bpr-data/research/SA-PHY-000003.json',
  ]) {
    const raw = readText(jsonPath);
    assert.ok(raw.includes(ZENODO_DOI), `${jsonPath} missing ${ZENODO_DOI}`);
    assert.ok(raw.includes(HF_URL), `${jsonPath} missing ${HF_URL}`);
  }
});
