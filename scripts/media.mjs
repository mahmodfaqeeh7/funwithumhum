// Publish finished videos as links Metricool can fetch, then hand the links to Claude through git.
// Uses a PUBLIC GitHub repo (default mahmodfaqeeh7/humhum-media) → one release per episode with the files as assets.
// Metricool copies each video when a post is scheduled, so after scheduling run --cleanup to delete the release.
// Needs the GitHub CLI once:  winget install GitHub.cli   then   gh auth login
// Usage: npm run media                 upload the episode + its parts, write exports/media.json, commit + push
//        npm run media -- --cleanup    delete this episode's release (after Claude scheduled everything)
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pickEpisode} from './lib/episode.mjs';

const REPO = process.env.MEDIA_REPO || 'mahmodfaqeeh7/humhum-media';
const ep = pickEpisode();
const tag = ep.id;
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, {stdio: opts.quiet ? 'pipe' : 'inherit', encoding: 'utf8'});
if (run('gh', ['--version'], {quiet: true}).status !== 0) {
  console.error('⛔ GitHub CLI missing →  winget install GitHub.cli   then   gh auth login'); process.exit(1);
}
if (process.argv.includes('--cleanup')) {
  const r = run('gh', ['release', 'delete', tag, '--repo', REPO, '--yes', '--cleanup-tag']);
  process.exit(r.status ?? 0);
}
if (run('gh', ['repo', 'view', REPO], {quiet: true}).status !== 0) {
  console.log(`📦 Creating public repo ${REPO} (only holds videos while they are being scheduled)`);
  const r = run('gh', ['repo', 'create', REPO, '--public', '--description', 'Humhum family: temporary video links for scheduling']);
  if (r.status !== 0) process.exit(1);
}
// a release needs at least one commit → seed a README if the repo is empty
if (run('gh', ['api', `repos/${REPO}/commits?per_page=1`], {quiet: true}).status !== 0) {
  const readme = Buffer.from('# humhum-media\nTemporary video links for scheduling. Files are deleted after scheduling.\n').toString('base64');
  const s = run('gh', ['api', '-X', 'PUT', `repos/${REPO}/contents/README.md`, '-f', 'message=init', '-f', `content=${readme}`], {quiet: true});
  if (s.status !== 0) { console.error('⛔ Could not seed the repo:', s.stderr); process.exit(1); }
}
const files = [ep.out, ep.out.replace(/\.mp4$/, '.ar.m4a')];
const pdir = `out/parts/${ep.id}`;
if (fs.existsSync(pdir)) files.push(...fs.readdirSync(pdir).filter((f) => f.endsWith('.mp4')).sort().map((f) => `${pdir}/${f}`));
const found = files.filter((f) => fs.existsSync(f));
const missing = files.filter((f) => !fs.existsSync(f));
if (missing.length) console.log(`⚠️  Not found (skipped): ${missing.join(', ')}`);
if (!found.length) { console.error('⛔ Nothing to upload. Run npm run render / npm run parts first.'); process.exit(1); }

// one release per episode; asset names must be unique → prefix with the episode id
const staged = 'tmp/media';
fs.mkdirSync(staged, {recursive: true});
const assets = found.map((f) => { const name = `${ep.id}__${path.basename(f)}`; fs.copyFileSync(f, `${staged}/${name}`); return {from: f, name, file: `${staged}/${name}`}; });
const exists = run('gh', ['release', 'view', tag, '--repo', REPO], {quiet: true}).status === 0;
console.log(`⬆️  Uploading ${assets.length} files to ${REPO} release ${tag} …`);
const r = exists
  ? run('gh', ['release', 'upload', tag, ...assets.map((a) => a.file), '--repo', REPO, '--clobber'])
  : run('gh', ['release', 'create', tag, ...assets.map((a) => a.file), '--repo', REPO, '--title', ep.title ?? tag, '--notes', 'Temporary links for scheduling (Metricool).']);
if (r.status !== 0) process.exit(r.status ?? 1);
fs.rmSync(staged, {recursive: true, force: true});

const links = Object.fromEntries(assets.map((a) => [path.basename(a.from), `https://github.com/${REPO}/releases/download/${tag}/${a.name}`]));
const out = `episodes/${ep.id}/exports/media.json`;
fs.writeFileSync(out, JSON.stringify({repo: REPO, release: tag, uploadedAt: new Date().toISOString(), links}, null, 2) + '\n');
console.log(`✅ Links → ${out}`);
run('git', ['add', out]);
run('git', ['commit', '-m', `media links ${ep.id}`]);
run('git', ['pull', '--no-edit']);
run('git', ['push']);
console.log('\n👉 Tell Claude "media ready" — it will read the links and prepare the schedule for your approval.');
