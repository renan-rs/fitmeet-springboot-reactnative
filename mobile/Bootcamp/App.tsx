import { StatusBar, StyleSheet } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import AppStateProvider from './src/contexts/AppContext';
import RootNavigator from './src/routes/RootNavigator';
import Toast from 'react-native-toast-message';

function App() {
  //const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar translucent backgroundColor="transparent" barStyle={'dark-content'} />
        <RootNavigator />
        {/* <View style={styles.container}>
            <Home />
        </View> */}
        <Toast autoHide={true} visibilityTime={3000} />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default App;
