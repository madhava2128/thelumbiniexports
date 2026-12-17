import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const Module = require("node:module");

const projectRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

/**
 * Compiles and loads a TypeScript module in Node without modifying source files,
 * supporting `@/*` path aliases and extensionless relative imports.
 */
function loadTsModule(filePath, cache = new Map()) {
  const absPath = path.resolve(filePath);
  if (cache.has(absPath)) {
    return cache.get(absPath).exports;
  }

  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: absPath,
  });

  const mod = new Module(absPath);
  mod.filename = absPath;
  mod.paths = Module._nodeModulePaths(path.dirname(absPath));
  cache.set(absPath, mod);

  const origRequire = mod.require.bind(mod);
  mod.require = (id) => {
    let resolved = id;
    if (id.startsWith("@/")) {
      resolved = path.join(projectRoot, "src", id.slice(2));
    } else if (id.startsWith(".")) {
      resolved = path.resolve(path.dirname(absPath), id);
    } else {
      return origRequire(id);
    }

    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return resolved.endsWith(".ts") || resolved.endsWith(".tsx")
        ? loadTsModule(resolved, cache)
        : origRequire(resolved);
    }
    if (fs.existsSync(`${resolved}.ts`)) {
      return loadTsModule(`${resolved}.ts`, cache);
    }
    if (fs.existsSync(`${resolved}.tsx`)) {
      return loadTsModule(`${resolved}.tsx`, cache);
    }
    if (fs.existsSync(path.join(resolved, "index.ts"))) {
      return loadTsModule(path.join(resolved, "index.ts"), cache);
    }
    return origRequire(id);
  };

  mod._compile(outputText, absPath);
  return mod.exports;
}

export function loadRoutesModule() {
  return loadTsModule(path.join(projectRoot, "src", "lib", "routes.ts"));
}

export function loadRobotsModule() {
  return loadTsModule(path.join(projectRoot, "src", "app", "robots.ts"));
}

export function loadBlogModule() {
  return loadTsModule(path.join(projectRoot, "src", "lib", "blog.ts"));
}

export function loadCertificatesModule() {
  return loadTsModule(path.join(projectRoot, "src", "lib", "certificates.ts"));
}

export function loadSiteModule() {
  return loadTsModule(path.join(projectRoot, "src", "content", "site.ts"));
}
