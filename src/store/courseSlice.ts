import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../api/axiosInstance';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Instructor {
    id: string;
    name: string;
    picture: string;
    email: string;
}

export interface Course {
    id: string;
    title: string;
    description: string;
    price: number;
    thumbnail: string;
    instructorId: string;
    category: string;
}

interface CourseState {
    courses: Course[];
    instructors: Instructor[];
    bookmarks: string[]; // array of course ids
    loading: boolean;
    error: string | null;
}

const initialState: CourseState = {
    courses: [],
    instructors: [],
    bookmarks: [],
    loading: false,
    error: null,
};

// Async memory load for bookmarks
export const loadBookmarks = createAsyncThunk('courses/loadBookmarks', async () => {
    const bm = await AsyncStorage.getItem('bookmarks');
    if (bm) {
        return JSON.parse(bm) as string[];
    }
    return [];
});

export const fetchCatalog = createAsyncThunk('courses/fetchCatalog', async () => {
    // Fetch from FreeAPI. Using randomusers for instructors and randomproducts for courses.
    const [usersRes, productsRes] = await Promise.all([
        apiClient.get('/api/v1/public/randomusers?page=1&limit=10'),
        apiClient.get('/api/v1/public/randomproducts?page=1&limit=20')
    ]);

    const instructors: Instructor[] = usersRes.data.data.data.map((u: any) => ({
        id: u.login.uuid,
        name: `${u.name.first} ${u.name.last}`,
        picture: u.picture.large,
        email: u.email
    }));

    const courses: Course[] = productsRes.data.data.data.map((p: any, index: number) => ({
        id: p.id.toString(),
        title: p.title,
        description: p.description,
        price: p.price,
        thumbnail: p.thumbnail || (p.images && p.images.length > 0 ? p.images[0] : 'https://via.placeholder.com/150'),
        instructorId: instructors[index % instructors.length].id,
        category: p.category
    }));

    return { instructors, courses };
});

export const toggleBookmarkThunk = createAsyncThunk(
    'courses/toggleBookmark',
    async (courseId: string, { getState }) => {
        const state = getState() as any;
        const bookmarks = [...state.courses.bookmarks];
        let newBookmarks;
        if (bookmarks.includes(courseId)) {
            newBookmarks = bookmarks.filter(id => id !== courseId);
        } else {
            newBookmarks = [...bookmarks, courseId];
        }
        await AsyncStorage.setItem('bookmarks', JSON.stringify(newBookmarks));
        return newBookmarks;
    }
);

const courseSlice = createSlice({
    name: 'courses',
    initialState,
    reducers: {
        toggleBookmark: (state, action: PayloadAction<string>) => {
            const courseId = action.payload;
            if (state.bookmarks.includes(courseId)) {
                state.bookmarks = state.bookmarks.filter(id => id !== courseId);
            } else {
                state.bookmarks.push(courseId);
            }
            // Async save is done here cautiously but strictly should be an effect
            AsyncStorage.setItem('bookmarks', JSON.stringify(state.bookmarks)).catch(() => { });
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCatalog.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCatalog.fulfilled, (state, action) => {
                state.loading = false;
                state.instructors = action.payload.instructors;
                state.courses = action.payload.courses;
            })
            .addCase(fetchCatalog.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch catalog';
            })
            .addCase(loadBookmarks.fulfilled, (state, action) => {
                state.bookmarks = action.payload;
            })
            .addCase(toggleBookmarkThunk.fulfilled, (state, action) => {
                state.bookmarks = action.payload;
            });
    }
});

export const { } = courseSlice.actions;
export default courseSlice.reducer;
