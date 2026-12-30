import fs from 'node:fs';
import path from 'node:path';

const outputDirectory = path.resolve('compiled');

function rewriteFile(filePath) {
  const contents = fs.readFileSync(filePath, 'utf8');
  const rewritten = contents.replace(/(['"])@(client|common|server)\/([^'"]+)\1/g, (match, quote, alias, modulePath) => {
    const targetPath = path.join(outputDirectory, alias, modulePath);
    let relativePath = path.relative(path.dirname(filePath), targetPath).replace(/\\/g, '/');
    if (!relativePath.startsWith('.')) {
      relativePath = `./${relativePath}`;
    }
    return `${quote}${relativePath}${quote}`;
  });

  if (rewritten !== contents) {
    fs.writeFileSync(filePath, rewritten);
  }
}

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(entryPath);
    } else if (/\.(?:c|m)?js$/.test(entry.name)) {
      rewriteFile(entryPath);
    }
  }
}

walk(outputDirectory);
