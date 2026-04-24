import React, { useEffect, useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';

import LedgerScreen from './src/screens/LedgerScreen';
import { FilmsProvider } from './src/lib/FilmsContext';
import { colors } from './src/theme/tokens';

// Keep splash up while we load fonts and bootstrap data
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    (async () => {
      // Try loading each font separately. Any missing file just falls back
      // to system fonts — the app stays usable without requiring the user
      // to download fonts before first run.
      const tryLoad = async (family, path) => {
        try {
          // require must be a literal, so each font has its own line below.
          await Font.loadAsync({ [family]: path });
          return true;
        } catch {
          return false;
        }
      };

      const loaders = [];
      try { loaders.push(tryLoad('Fraunces-Regular',        require('./assets/fonts/Fraunces-Regular.ttf'))); } catch {}
      try { loaders.push(tryLoad('Fraunces-Italic',         require('./assets/fonts/Fraunces-Italic.ttf'))); } catch {}
      try { loaders.push(tryLoad('Fraunces-SemiBold',       require('./assets/fonts/Fraunces-SemiBold.ttf'))); } catch {}
      try { loaders.push(tryLoad('Fraunces-Bold',           require('./assets/fonts/Fraunces-Bold.ttf'))); } catch {}
      try { loaders.push(tryLoad('JetBrainsMono-Regular',   require('./assets/fonts/JetBrainsMono-Regular.ttf'))); } catch {}
      try { loaders.push(tryLoad('JetBrainsMono-Medium',    require('./assets/fonts/JetBrainsMono-Medium.ttf'))); } catch {}
      await Promise.all(loaders);
      setFontsReady(true);
    })();
  }, []);

  const onLayout = useCallback(async () => {
    if (fontsReady) {
      try { await SplashScreen.hideAsync(); } catch {}
    }
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <View style={styles.root} onLayout={onLayout}>
        <FilmsProvider>
          <LedgerScreen />
        </FilmsProvider>
        <StatusBar style="dark" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
});
