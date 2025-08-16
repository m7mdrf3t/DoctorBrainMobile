module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Use the correct Reanimated plugin for v3.17.4
      'react-native-reanimated/plugin',
    ],
  };
};
