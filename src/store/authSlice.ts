import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/axiosInstance';

import { User, AuthState } from '../types/auth';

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

export const updateProfileThunk = createAsyncThunk(
    'auth/updateProfile',
    async (updates: Partial<User>, { getState }) => {
        const state = getState() as any;
        if (!state.auth.user) throw new Error('Not logged in');

        const updatedUser = { ...state.auth.user, ...updates };


        await SecureStore.setItemAsync('auth_user', JSON.stringify(updatedUser));


        return updatedUser;
    }
);

export const enrollInCourseThunk = createAsyncThunk(
    'auth/enroll',
    async (_, { getState }) => {
        const state = getState() as any;
        if (!state.auth.user) throw new Error('Not logged in');

        const updatedUser = {
            ...state.auth.user,
            enrolledCount: (state.auth.user.enrolledCount || 0) + 1,
            progress: Math.min((state.auth.user.progress || 0) + 5, 100)
        };

        await SecureStore.setItemAsync('auth_user', JSON.stringify(updatedUser));
        return updatedUser;
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.error = null;

        },
        authFailed: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
        },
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
        builder.addCase(updateProfileThunk.fulfilled, (state, action) => {
            state.user = action.payload;
        });
        builder.addCase(enrollInCourseThunk.fulfilled, (state, action) => {
            state.user = action.payload;
        });
    }
});

export const { loginSuccess, authFailed } = authSlice.actions;
export default authSlice.reducer;
