#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');
const eslintScope = require('eslint-scope');

const root = process.cwd();
const jsRoot = path.join(root, 'js');
const htmlPath = path.join(root, 'workspace.html');
const cssPath = path.join(root, 'css', 'app.css');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : (entry.isFile() && entry.name.endsWith('.js') ? [full] : []);
  });
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

const files = walk(jsRoot).sort();
const modules = [];
const definitionOwners = new Map();

for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const ast = acorn.parse(source, {
    ecmaVersion: 'latest',
    sourceType: 'script',
    allowHashBang: true,
    allowReturnOutsideFunction: true,
    locations: true
  });
  const manager = eslintScope.analyze(ast, {
    ecmaVersion: 2022,
    sourceType: 'script',
    optimistic: true,
    ignoreEval: true
  });
  const globalScope = manager.scopes.find((scope) => scope.type === 'global') || manager.globalScope;
  const definitions = [...globalScope.set.entries()]
    .filter(([, variable]) => variable.defs && variable.defs.length)
    .map(([name]) => name);
  for (const name of definitions) {
    if (!definitionOwners.has(name)) definitionOwners.set(name, new Set());
    definitionOwners.get(name).add(relative(file));
  }
  modules.push({
    file: relative(file),
    source,
    manager,
    definitions: new Set(definitions)
  });
}

const edgeMap = new Map();
for (const module of modules) {
  const targets = new Map();
  for (const reference of module.manager.globalScope.through) {
    const name = reference.identifier && reference.identifier.name;
    if (!name) continue;
    const owners = definitionOwners.get(name);
    if (!owners) continue;
    for (const owner of owners) {
      if (owner === module.file) continue;
      if (!targets.has(owner)) targets.set(owner, new Set());
      targets.get(owner).add(name);
    }
  }
  for (const [target, symbols] of targets) {
    edgeMap.set(module.file + ' -> ' + target, [...symbols].sort());
  }
}

const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const htmlIds = new Set([...html.matchAll(/\\bid=["']([^"']+)["']/g)].map((match) => match[1]));
const jsIdRefs = new Map();
const jsClassRefs = new Set();

function addIdRef(file, id, line) {
  if (!id) return;
  if (!jsIdRefs.has(id)) jsIdRefs.set(id, new Set());
  jsIdRefs.get(id).add(file + ':' + line);
}

for (const module of modules) {
  const src = module.source;
  const file = module.file;
  for (const match of src.matchAll(/(?:getElementById|querySelector)\\(\\s*['"]#?([A-Za-z_][\\w:-]*)['"]\\s*\\)/g)) {
    addIdRef(file, match[1], src.slice(0, match.index).split('\\n').length);
  }
  for (const match of src.matchAll(/\\$\\(\\s*['"]([A-Za-z_][\\w:-]*)['"]\\s*\\)/g)) {
    addIdRef(file, match[1], src.slice(0, match.index).split('\\n').length);
  }
  for (const match of src.matchAll(/classList\\.(?:add|remove|toggle|contains)\\([^)]*?['"]([A-Za-z_][\\w-]*)['"]/g)) jsClassRefs.add(match[1]);
}

const cssClasses = new Set([...css.matchAll(/\\.([A-Za-z_][\\w-]*)/g)].map((match) => match[1]));
const missingIds = [...jsIdRefs.keys()].filter((id) => !htmlIds.has(id));
const dynamicClassNames = [...jsClassRefs].filter((name) => !cssClasses.has(name));

const result = {
  parser: { acorn: require('acorn/package.json').version, eslintScope: require('eslint-scope/package.json').version },
  moduleCount: modules.length,
  modules: modules.map((module) => ({ file: module.file, bytes: Buffer.byteLength(module.source), topLevelDefinitions: module.definitions.size })),
  crossFileGlobalEdges: [...edgeMap.entries()].map(([edge, symbols]) => ({ edge, symbolCount: symbols.length, symbols })),
  crossFileEdgeCount: edgeMap.size,
  workspaceStaticIdCount: htmlIds.size,
  staticallyReferencedIdCount: jsIdRefs.size,
  unresolvedStaticIds: missingIds.map((id) => ({ id, references: [...jsIdRefs.get(id)] })),
  cssClassSelectorCount: cssClasses.size,
  jsRuntimeClassNames: [...jsClassRefs].sort(),
  jsRuntimeClassNamesNotFoundInCss: dynamicClassNames
};

process.stdout.write(JSON.stringify(result, null, 2) + '\\n');
