import { cssCompiler } from '@master/js-config/knip'

import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  compilers: { css: cssCompiler },
  entry: ['src/index.ts', 'src/**/*.css'],
  project: ['src/**/*.{ts,tsx,css}'],
}

export default config
