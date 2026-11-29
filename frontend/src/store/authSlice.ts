
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface User {
    id: string;
    username: string;
    email: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    authInitialized: boolean;
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    authInitialized: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        login(state, action: PayloadAction<User>) {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.authInitialized = true;
        },

        initializeAuth(state, action: PayloadAction<User>) {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.authInitialized = true;
        },

        finishAuthInitialization(state) {
            state.authInitialized = true;
        },

        logout(state) {
            state.user = null;
            state.isAuthenticated = false;
            state.authInitialized = true;
        },
    },
});

export const {
    login,
    initializeAuth,
    finishAuthInitialization,
    logout,
} = authSlice.actions;

export default authSlice.reducer;
