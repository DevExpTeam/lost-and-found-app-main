import React, { useState, useEffect, Suspense } from 'react';
import { LogBox } from 'react-native';
import * as Font from 'expo-font';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware, combineReducers } from 'redux';
import ReduxThunk from 'redux-thunk';
import * as Facebook from 'expo-facebook';
import i18n from 'i18n-js';
import 'react-native-gesture-handler';

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import userReducer from './store/reducers/user';
import postsReducer from './store/reducers/posts';
import categoriesReducer from './store/reducers/categories';

import Loader from './components/UI/Loader';
import { loadLanguageSetting } from './shared/storage';
import { API_KEY } from '@env';

// ⛔ Suppress warning messages you don’t want to see
LogBox.ignoreLogs(['Setting a timer']);

// ✅ Firebase config (modular)
const firebaseConfig = {
  apiKey: API_KEY,
  authDomain: 'lost-and-found-app-57469.firebaseapp.com',
  databaseURL: 'https://lost-and-found-app-57469.firebaseio.com',
  projectId: 'lost-and-found-app-57469',
  storageBucket: 'lost-and-found-app-57469.appspot.com',
  messagingSenderId: '648040158261',
  appId: '1:648040158261:web:368f7f888fba3f585c0d7c',
  measurementId: 'G-Z4DKW64NF4',
};

// ✅ Initialize Firebase only once
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ✅ Facebook SDK initialization
Facebook.initializeAsync({
  appId: '1030138017425746',
  appName: 'lost and found',
});

// ✅ i18n setup
i18n.translations = {
  en: require('./locales/en.json'),
  th: require('./locales/th.json'),
};

// ✅ Redux store setup
const rootReducer = combineReducers({
  user: userReducer,
  posts: postsReducer,
  categories: categoriesReducer,
});

const store = createStore(rootReducer, applyMiddleware(ReduxThunk));

// ✅ Load fonts
const fetchFonts = () =>
  Font.loadAsync({
    kanit: require('./assets/fonts/Kanit-Regular.ttf'),
    'kanit-light': require('./assets/fonts/Kanit-Light.ttf'),
    'kanit-bold': require('./assets/fonts/Kanit-Bold.ttf'),
  });

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const StartupScreen = React.lazy(() => import('./screens/StartupScreen'));

  useEffect(() => {
    fetchFonts().then(() => setFontsLoaded(true));
    loadLanguageSetting();
  }, []);

  if (!fontsLoaded) {
    return <Loader visible={true} alpha={1} />;
  }

  return (
    <Provider store={store}>
      <Suspense fallback={<Loader visible={true} alpha={1} />}>
        <StartupScreen />
      </Suspense>
    </Provider>
  );
}
