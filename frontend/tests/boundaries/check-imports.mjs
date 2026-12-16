import { ESLint } from 'eslint';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const eslint = new ESLint({ cwd: root });
const fixtures = [
  ['valid-public', 'src/app/example.ts', false],
  ['invalid-reverse', 'src/shared/lib/example.ts', true],
  ['invalid-deep', 'src/app/example.ts', true],
  ['invalid-cross', 'src/features/home/example.ts', true],
  ['invalid-relative', 'src/app/example.ts', true],
  ['invalid-dynamic', 'src/app/example.ts', true],
  ['invalid-computed-dynamic', 'src/app/example.ts', true],
  ['invalid-type', 'src/app/example.ts', true],
  ['valid-mock', 'src/shared/lib/msw/handlers.ts', false],
  ['invalid-mock', 'src/shared/lib/example.ts', true],
];
let failures = 0;
for (const [name, location, shouldFail] of fixtures) {
  const code = await readFile(
    path.join(here, 'fixtures', `${name}.ts`),
    'utf8',
  );
  const [result] = await eslint.lintText(code, {
    filePath: path.join(root, location),
  });
  const boundaryFailed = result.messages.some(
    (message) => message.ruleId === 'architecture/boundary',
  );
  if (boundaryFailed !== shouldFail) {
    console.error(
      `${name}: expected boundary violation ${shouldFail}, got ${boundaryFailed}`,
    );
    failures++;
  }
}
const longPage = `export default function Page() {\n${'  void 1;\n'.repeat(81)}return null; }\n`;
const [pageResult] = await eslint.lintText(longPage, {
  filePath: path.join(root, 'src/app/too-long/page.tsx'),
});
if (!pageResult.messages.some((message) => message.ruleId === 'max-lines')) {
  console.error('page length fixture did not fail');
  failures++;
}
if (failures) process.exitCode = 1;
else console.info('Import boundaries and page length fixtures passed');
