import { combineReducers } from "@reduxjs/toolkit";
import statsReducer from "./stats.slice";

// combineReducers menggabungkan semua slice reducer menjadi satu root reducer.
// Saat ini hanya ada satu slice (stats), namun mudah ditambah di masa depan.
const rootReducer = combineReducers({
  stats: statsReducer,
});

export default rootReducer;
