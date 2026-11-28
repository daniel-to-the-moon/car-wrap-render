const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders.push(path.resolve(__dirname, '../assets/patterns'));
config.resolver.nodeModulesPaths.push(path.resolve(__dirname, 'node_modules'));

module.exports = config;
