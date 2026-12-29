# Setup, step by step (Task 1, first half)

Goal: **"Hello Cerro" on the Android emulator.** This is Steps 1 to 5 of Task 1 in the plan, with the full commands and code.

Tried on Linux on Dec 28: the packages installed and the Android bundle built. **Not yet tried on Windows or on an emulator.**

Use **Windows PowerShell**, not WSL. Skip any step that is already done.

## 0. The project must be on the Windows side

The repo lives on the Windows drive, for example `C:\dev\cerro-mobile-practice`. Claude Code, Node, Expo, the fake server and the emulator all run from Windows. Avoid folders that OneDrive syncs, such as Desktop or Documents, because it would try to sync `node_modules`.

**Check where you are:**

```powershell
(Get-Location).ProviderPath
```

| It shows | Meaning |
|---|---|
| `C:\...` | Good, this is the Windows side |
| `\\wsl$\...` or `\\wsl.localhost\...` | Inside WSL. Move it, see below |

If the terminal shows a path like `/home/...`, that is a WSL terminal. `/mnt/c/...` means the files are on Windows but the terminal is WSL: open PowerShell and go to the same folder under `C:\`.

**New copy on Windows:**

```powershell
mkdir C:\dev -Force
cd C:\dev
git clone -b claude/project-thread-m5yvr5 https://github.com/nickos8/cerro-mobile-practice.git
cd cerro-mobile-practice
```

**If the repo is inside WSL:** in the WSL folder, run `git status`. If it lists changes, commit and push them first. Then make the new copy above. Don't copy the old folder across: `node_modules` installed in WSL won't work properly on Windows. Keep the old folder until the new copy works, but don't work in it.

All steps below start in the repo folder.

## 1. Check Node

```powershell
node -v
```

It should be 22.13 or newer on the 22 line, or 24.3 or newer on the 24 line.

## 2. Create the Expo app next to the repo and copy in only what we need

Don't copy anything else. The template's own `AGENTS.md` or `CLAUDE.md` would replace ours.

```powershell
cd ..
npx create-expo-app@latest cerro-temp --template blank@sdk-57 --no-install
Copy-Item cerro-temp\app.json, cerro-temp\package.json, cerro-temp\.gitignore cerro-mobile-practice
Copy-Item cerro-temp\assets cerro-mobile-practice -Recurse
Remove-Item cerro-temp -Recurse -Force
cd cerro-mobile-practice
npm pkg set name=cerro-mobile-practice main=expo-router/entry
Add-Content .gitignore "`nmock-server/data.json"
```

## 3. Install, one line at a time

`react-dom` is needed even though we don't use the web. Without it, the third line fails with a version conflict (`ERESOLVE`).

```powershell
npm install
npx expo install expo-router react-dom react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-font expo-sqlite expo-secure-store expo-camera expo-location react-native-webview react-native-reanimated react-native-worklets
npm install nativewind@4.2.7 axios @tanstack/react-query zustand zod react-hook-form @hookform/resolvers react-native-signature-canvas @expo-google-fonts/barlow
npm install -D tailwindcss@^3.4.17 babel-preset-expo@~57.0.0
```

## 4. Edit `app.json`

Change `name` to `"Cerro Practice"` and `slug` to `"cerro-mobile-practice"`, then add this line under `slug`:

```json
"scheme": "cerropractice",
```

## 5. Create four settings files in the main folder

These are only settings, so the developer can paste them.

`babel.config.js`

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
```

`metro.config.js`

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });
```

`tailwind.config.js` (the prototype's colours)

```js
module.exports = {
  content: ['./app/**/*.js', './src/**/*.js'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#31d7b4', 50: '#f1fdf9', 100: '#cdfbed', 700: '#047862', 800: '#0f5f4f' },
        ink: '#333333',
        muted: '#6c727e',
        line: '#e4e8ef',
        page: '#f7f9fb',
        danger: '#f14444',
      },
      fontFamily: {
        barlow: ['Barlow_400Regular'],
        'barlow-bold': ['Barlow_700Bold'],
      },
    },
  },
};
```

`global.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## 6. Create the `app` folder and type these two files

`app/_layout.js` wraps every screen. It waits for the font, then shows the current screen.

```js
import '../global.css';
import { Stack } from 'expo-router';
import { useFonts, Barlow_400Regular, Barlow_700Bold } from '@expo-google-fonts/barlow';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Barlow_400Regular, Barlow_700Bold });

  if (!fontsLoaded) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}
```

`app/index.js` is the first screen. In Expo Router, each file in `app` is a screen.

```js
import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View className="flex-1 items-center justify-center bg-page">
      <Text className="font-barlow-bold text-3xl text-brand-700">Hello Cerro</Text>
    </View>
  );
}
```

## 7. Run it

Start the emulator in Android Studio, then:

```powershell
npx expo start --android --clear
```

**Done when** "Hello Cerro" shows in dark teal. If Expo Go reports a different SDK, install its SDK 57 build from expo.dev/go.

Next: the second half of Task 1, the fake server with login. See Steps 6 to 9 of Task 1 in `docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md`.
