// Fixed, and west of UTC: a day read in local time moves back one day there.
process.env.TZ = 'America/New_York';

// pnpm keeps each package in `node_modules/.pnpm/<name>/node_modules`, so the
// pattern allows that prefix before the packages that ship untranspiled code.
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?((jest-)?react-native|@react-native(-community|-async-storage|-picker)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@ui-kitten/.*|@eva-design/.*))',
  ],
};
