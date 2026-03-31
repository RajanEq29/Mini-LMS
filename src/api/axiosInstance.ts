import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';

const apiClient = axios.create({
    baseURL: 'https://api.freeapi.app/',
    timeout: 10000, // 10s timeout
});

// Retry configuration
const MAX_RETRIES = 2;

apiClient.interceptors.request.use(
    async (config) => {
        try {
            const token = await SecureStore.getItemAsync('auth_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (e) {
            // Handle SecureStore reading error silently
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // Retry logic
        if (error.code === 'ECONNABORTED' || error.message.includes('Network Error')) {
            if (!originalRequest._retryCount) {
                originalRequest._retryCount = 0;
            }

            if (originalRequest._retryCount < MAX_RETRIES) {
                originalRequest._retryCount += 1;
                // Wait exponentially
                await new Promise(resolve => setTimeout(resolve, 1000 * originalRequest._retryCount));
                return apiClient(originalRequest);
            }
        }

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
            // Normally we would dispatch a logout action here or trigger token refresh
            // Since we don't have store access in this file directly to avoid circular deps
            // We will handle logout dispatch via an event emitter or return error to slice
            try {
                await SecureStore.deleteItemAsync('auth_token');
            } catch (e) {
                // silent
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
