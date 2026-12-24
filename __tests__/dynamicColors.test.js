import {resolveTheme} from '../src/theme/dynamicColors';
import {lightColors, darkColors} from '../src/theme/colors';

const palettes = {light: {primary: '#334455', cardDark: '#FAFAFA'}, dark: {primary: '#CCDDFF', cardDark: '#222222'}};

test('dynamic mode uses the system light or dark palette', () => {
  expect(resolveTheme('Dynamic', 'light', palettes)).toEqual({isDark: false, colors: {...lightColors, ...palettes.light}});
  expect(resolveTheme('Dynamic', 'dark', palettes)).toEqual({isDark: true, colors: {...darkColors, ...palettes.dark}});
});

test('static modes remain unchanged and missing or invalid dynamic palettes fall back', () => {
  expect(resolveTheme('System', 'dark', palettes)).toEqual({isDark: true, colors: darkColors});
  expect(resolveTheme('Light', 'dark', palettes)).toEqual({isDark: false, colors: lightColors});
  expect(resolveTheme('Dark', 'light', palettes)).toEqual({isDark: true, colors: darkColors});
  expect(resolveTheme('Dynamic', 'dark', null)).toEqual({isDark: true, colors: darkColors});
  expect(resolveTheme('Dynamic', 'light', {light: {primary: 'invalid'}})).toEqual({isDark: false, colors: lightColors});
});
