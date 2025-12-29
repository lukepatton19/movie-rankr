import { StatusBar } from 'expo-status-bar';
import { MovieProvider } from './src/context/MovieContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <MovieProvider>
      <AppNavigator />
      <StatusBar style="light" />
    </MovieProvider>
  );
}
