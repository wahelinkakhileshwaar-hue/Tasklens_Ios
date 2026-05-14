const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Fix for Intel Mac compatibility
    unstable_enableSymlinks: false,
    unstable_enablePackageExports: false,
  },
  transformer: {
    // Ensure proper JS transformation for Intel Macs
    unstable_allowRequireContext: false,
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);