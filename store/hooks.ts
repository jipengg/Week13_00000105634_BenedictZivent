import type { TypedUseSelectorHook } from "react-redux";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// useAppDispatch & useAppSelector adalah versi yang sudah diberi tipe
// (TypeScript) dari hook bawaan react-redux, agar aman dipakai di komponen.
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
