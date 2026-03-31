export interface User {
    id: string;
    username: string;
    email: string;
    avatar?: string | { uri: string };
    progress?: number;
    enrolledCount?: number;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    loading: boolean;
    error: string | null;
    isInitialized: boolean;
}
