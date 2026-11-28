const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Web-Vorschau: native-only Pakete durch kleine Platzhalter ersetzen (betrifft nur --platform web, nie die App).
const webStubs = { 'react-native-maps': path.join(__dirname, 'web-stubs/react-native-maps.js') };
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && webStubs[moduleName]) return { type: 'sourceFile', filePath: webStubs[moduleName] };
  return resolveRequest ? resolveRequest(context, moduleName, platform) : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
