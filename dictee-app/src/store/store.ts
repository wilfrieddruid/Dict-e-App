// // // src/store/store.ts
// // import { configureStore } from '@reduxjs/toolkit';
// // // import authReducer from './slices/authSlice';

// // // export const store = configureStore({
// // //   reducer: {
// // //     auth: authReducer,
// // //   },
// // // });

// // // export type RootState   = ReturnType<typeof store.getState>;
// // // export type AppDispatch = typeof store.dispatch;

// // src/store/store.ts
// import { configureStore } from '@reduxjs/toolkit';
// import authReducer   from './slices/authSlice';
// import levelsReducer from './slices/levelsSlice';

// export const store = configureStore({
//   reducer: {
//     auth:   authReducer,
//     levels: levelsReducer,
//   },
// });

// export type RootState   = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;

// src/store/store.ts
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import authReducer   from './slices/authSlice';
import levelsReducer from './slices/levelsSlice';

export const store = configureStore({
  reducer: {
    auth:   authReducer,
    levels: levelsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // évite les warnings avec les dates
    }),
});

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Hooks typés — utilise TOUJOURS ces hooks au lieu de useDispatch/useSelector raw
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;