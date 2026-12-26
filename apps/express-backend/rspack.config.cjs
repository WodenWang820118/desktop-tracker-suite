const { join } = require('node:path');
const { NxAppRspackPlugin } = require('@nx/rspack/app-plugin');

module.exports = {
  output: {
    path: join(__dirname, '../../dist/express-backend'),
  },
  // The packaged sidecar resolves files relative to the emitted bundle.
  node: {
    __dirname: false,
    __filename: false,
  },
  plugins: [
    new NxAppRspackPlugin({
      target: 'node',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ['./src/assets'],
      outputFileName: 'main.js',
      outputHashing: 'none',
      // Nest and TypeORM read class names at runtime, so the bundle stays unminified.
      optimization: false,
      sourceMap: 'source-map',
      externalDependencies: 'all',
      generatePackageJson: true,
      typeCheckOptions: false,
    }),
  ],
};
