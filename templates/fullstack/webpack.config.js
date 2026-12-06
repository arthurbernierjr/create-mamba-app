const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
module.exports = {
  entry: './src/index.mamba',
  output: {path:path.resolve(__dirname,'public/js'), filename:'app.[contenthash].js', publicPath:'/js/', clean:true},
  devtool:'source-map',
  resolve:{extensions:['.mamba','.js']},
  module:{rules:[{test:/\.mamba$/,exclude:/node_modules/,use:[{loader:path.resolve(__dirname,'tools/mamba-loader.js')}]}]},
  plugins:[new HtmlWebpackPlugin({template:'./src/index.html',filename:'../index.html'})],
};
