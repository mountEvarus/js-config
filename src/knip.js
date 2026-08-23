/** Extracts npm package references from CSS @import statements. */
export const cssCompiler = (text) =>
  [...text.matchAll(/@import\s+['"]([^.][^'"]*)['"]/g)]
    .map(([, id]) => `import '${id}';`)
    .join('\n')
