const fs = require('node:fs');
const assert = require('node:assert/strict');
const gradle = fs.readFileSync('android/app/build.gradle', 'utf8');
const pkg = require('../package.json');
const lock = require('../package-lock.json');
function extract(pattern, label) {
  const match = gradle.match(pattern);
  assert.ok(match, 'Missing Android ' + label);
  return match[1];
}
const version = extract(/^\s*versionName "([\d]+\.[\d]+\.[\d]+)"\s*$/m, 'versionName');
const build = extract(/^\s*versionCode (\d+)\s*$/m, 'versionCode');
const applicationId = extract(/^\s*applicationId "([\w.]+)"\s*$/m, 'applicationId');
assert.equal(applicationId, 'org.opencodequark.scanivoqr');
assert.equal(pkg.version, version);
assert.equal(lock.version, version);
assert.equal(lock.packages[''].version, version);
assert.ok(Number(build) > 0);
const values = {VERSION: version, BUILD: build, APPLICATION_ID: applicationId};
const output = Object.entries(values).map(([key, value]) => key + '=' + value).join('\n') + '\n';
if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, output);
process.stdout.write(output);
