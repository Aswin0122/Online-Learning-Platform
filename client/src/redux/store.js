import { combineReducers, configureStore } from '@reduxjs/toolkit'
import userReducer from './user/userSlice'
import { persistReducer, persistStore } from 'redux-persist'
import storage from 'redux-persist/lib/storage'



const rootReducer = combineReducers({ user: userReducer })

const PersistConfig = {
    key:'root',
    storage,
    version:1,
}


const persistedReducer = persistReducer(PersistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  devTools: process.env.NODE_ENV !== 'production',
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
})

export const persistor = persistStore(store)

// Expose store for debugging in console (dev only)
if (process.env.NODE_ENV !== 'production') {
  window.__REDUX_STORE__ = store
}