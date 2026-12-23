#!/usr/bin/env node
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// Public GitHub App identifiers. The private key stays outside the repository.
const appId = '6350198';
const org = 'Behind-a-mask';
const keyPath = process.env.MAINTAINER_GH_KEY;
const args = process.argv.slice(2);
if (!keyPath || !args.length) {
  console.error('Usage: MAINTAINER_GH_KEY=/path/to/key.pem node scripts/maintainer-gh.mjs <gh arguments>');
  process.exit(1);
}

function environment(token) {
  return { ...process.env, GH_HOST: 'github.com', GH_TOKEN: token, GITHUB_TOKEN: token };
}

async function api(path, token, method = 'GET') {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'maintainer-gh-helper' },
  });
  if (!response.ok) throw new Error(`GitHub authentication request failed for ${path} (HTTP ${response.status}).`);
  return response.json();
}

try {
  const now = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const payload = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iat: now - 60, exp: now + 540, iss: appId })}`;
  const signature = createSign('RSA-SHA256').update(payload).sign(readFileSync(keyPath), 'base64url');
  const jwt = `${payload}.${signature}`;
  const installation = await api(`/orgs/${org}/installation`, jwt);
  const { token } = await api(`/app/installations/${installation.id}/access_tokens`, jwt, 'POST');
  if (!token) throw new Error('GitHub did not return an installation token.');
  const result = spawnSync('gh', args, { env: environment(token), stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exit(result.status ?? 1);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
