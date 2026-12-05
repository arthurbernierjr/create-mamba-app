// Builds src/index.mamba into public/js/dist and writes public/index.html from
// src/index.html, as the original webpack.config.js did (babel-loader replaced
// by tools/mamba-loader.js; the SCSS modules stay SCSS modules).
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, argv) => {
  const dev = argv && argv.mode === 'development';
  return {
    entry: { App: './src/index.mamba' },
    output: {
      path: path.resolve(__dirname, 'public/js/dist'),
      filename: '[name].[contenthash].js',
      sourceMapFilename: '[name].js.map',
      publicPath: '/js/dist/',
      clean: true,
    },
    devtool: 'source-map',
    resolve: { extensions: ['.mamba', '.js'] },
    module: {
      rules: [
        {
          test: /\.mamba$/,
          exclude: /node_modules/,
          use: [{ loader: path.resolve(__dirname, 'tools/mamba-loader.js'), options: { typeCheck: 'warn' } }],
        },
        {
          test: /\.scss$/,
          use: [
            'style-loader',
            { loader: 'css-loader', options: { modules: { namedExport: false, exportLocalsConvention: 'as-is' } } },
            'sass-loader',
          ],
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        inject: true,
        hash: true,
        template: './src/index.html',
        filename: '../../index.html',
      }),
    ],
    optimization: {
      splitChunks: { chunks: 'all', minSize: 0 },
      usedExports: true,
      sideEffects: true,
    },
    performance: { hints: false },
    stats: dev ? 'minimal' : 'normal',
  };
};
