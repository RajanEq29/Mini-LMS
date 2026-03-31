import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/axiosInstance';

export interface User {
    id: string;
    username: string;
    email: string;
    avatar?: string;
    progress?: number;
    enrolledCount?: number;
}

interface AuthState {
    user: User | null;
    token: string | null;
    loading: boolean;
    error: string | null;
    isInitialized: boolean;
}

const initialState: AuthState = {
    user: null,
    token: null,
    loading: false,
    error: null,
    isInitialized: false,
};

export const initializeAuth = createAsyncThunk('auth/initialize', async () => {
    const token = await SecureStore.getItemAsync('auth_token');
    const userStr = await SecureStore.getItemAsync('auth_user');
    let user = null;
    if (userStr) {
        try {
            user = JSON.parse(userStr);
        } catch { }
    }
    return { token, user };
});

export const logout = createAsyncThunk('auth/logout', async () => {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('auth_user');
    return null;
});

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.error = null;
            // Side effects like SecureStore.setItemAsync should be done in thunk or components
        },
        authFailed: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
        },
        updateProfilePicture: (state, action: PayloadAction<string>) => {
            if (state.user) {
                state.user.avatar = action.payload;
            }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(initializeAuth.fulfilled, (state, action) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isInitialized = true;
        });
        builder.addCase(logout.fulfilled, (state) => {
            state.token = null;
            state.user = null;
        });
    }
});

export const { loginSuccess, authFailed, updateProfilePicture } = authSlice.actions;
export default authSlice.reducer;
