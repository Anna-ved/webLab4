import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

interface AuthState {
    isAuthenticated: boolean;
    username: string | null;
    loading: boolean;
}

const initialState: AuthState = {
    isAuthenticated: localStorage.getItem('isAuthenticated') === 'true',
    username: localStorage.getItem('username'),
    loading: true
};

export const checkAuth = createAsyncThunk(
    'auth/checkAuth',
    async () => {
        try {
            const response = await axios.get(
                'http://localhost:8080/webLab4-1.0-SNAPSHOT/api/points',
                { withCredentials: true }
            );
            return { authenticated: true };
        } catch (error: any) {
            if (error.response?.status === 401) {
                return { authenticated: false };
            }
            return { authenticated: false };
        }
    }
);

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        login: (state, action) => {
            state.isAuthenticated = true;
            if (typeof action.payload === 'object') {
                state.username = action.payload.username;
                if (action.payload.userId) {
                    localStorage.setItem('userId', action.payload.userId.toString());
                }
                localStorage.setItem('username', action.payload.username);
            } else {
                state.username = action.payload;
                localStorage.setItem('username', action.payload);
            }
            state.loading = false;
            localStorage.setItem('isAuthenticated', 'true');
        },
        logout: (state) => {
            state.isAuthenticated = false;
            state.username = null;
            state.loading = false;
            localStorage.removeItem('username');
            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('userId');
            localStorage.removeItem('form_x');
            localStorage.removeItem('form_y');
            localStorage.removeItem('form_r');
            axios.get('http://localhost:8080/webLab4-1.0-SNAPSHOT/api/logout', {
                withCredentials: true
            }).catch(() => {});
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(checkAuth.pending, (state) => {
                state.loading = true;
            })
            .addCase(checkAuth.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = action.payload.authenticated;

                if (!action.payload.authenticated) {
                    localStorage.removeItem('username');
                    localStorage.removeItem('isAuthenticated');
                }
            })
            .addCase(checkAuth.rejected, (state) => {
                state.loading = false;
                state.isAuthenticated = false;
            });
    }
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;