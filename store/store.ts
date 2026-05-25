import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./rootReducer";

// configureStore membuat Redux store global dari rootReducer.
// Store ini menjadi sumber state tunggal sehingga tidak terjadi props drilling.
export const store = configureStore({
  reducer: rootReducer,
});

// Tipe bantu agar penggunaan state & dispatch aman di TypeScript.
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
