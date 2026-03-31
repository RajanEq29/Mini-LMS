import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LegendList } from '@legendapp/list';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { fetchCatalog, toggleBookmark, loadBookmarks } from '../../store/courseSlice';
import { Course } from '../../store/courseSlice';
import { checkBookmarkThreshold } from '../../utils/notifications';

export default function CourseListScreen({ navigation }: any) {
    const dispatch = useDispatch<AppDispatch>();
    const { courses, instructors, bookmarks, loading } = useSelector((state: RootState) => state.courses);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        dispatch(loadBookmarks());
        if (courses.length === 0) {
            dispatch(fetchCatalog());
        }
    }, [dispatch]);

    useEffect(() => {
        checkBookmarkThreshold(bookmarks.length);
    }, [bookmarks.length]);

    const onRefresh = async () => {
        setRefreshing(true);
        await dispatch(fetchCatalog());
        setRefreshing(false);
    };

    const filteredCourses = useMemo(() => {
        if (!search) return courses;
        return courses.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));
    }, [search, courses]);

    const renderItem = useCallback(({ item }: { item: Course }) => {
        const instructor = instructors.find(i => i.id === item.instructorId);
        const isBookmarked = bookmarks.includes(item.id);

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('CourseDetails', { courseId: item.id })}
            >
                <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
                <View style={styles.content}>
                    <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.instructor}>Instructor: {instructor?.name || 'Unknown'}</Text>
                    <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                    <TouchableOpacity
                        style={styles.bookmarkBtn}
                        onPress={() => dispatch(toggleBookmark(item.id))}
                    >
                        <Text style={{ color: isBookmarked ? '#e74c3c' : '#7f8c8d', fontWeight: 'bold' }}>
                            {isBookmarked ? '♥ Bookmarked' : '♡ Bookmark'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    }, [instructors, bookmarks, dispatch, navigation]);

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.searchInput}
                placeholder="Search courses..."
                value={search}
                onChangeText={setSearch}
            />
            {loading && !refreshing && courses.length === 0 ? (
                <ActivityIndicator size="large" style={{ marginTop: 50 }} />
            ) : (
                <LegendList
                    data={filteredCourses}
                    renderItem={renderItem}
                    estimatedItemSize={120}
                    keyExtractor={(item) => item.id}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f0f0' },
    searchInput: { margin: 10, padding: 12, backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
    card: { flexDirection: 'row', backgroundColor: 'white', marginHorizontal: 10, marginBottom: 10, borderRadius: 8, overflow: 'hidden', elevation: 2 },
    thumbnail: { width: 100, height: 120, backgroundColor: '#eee' },
    content: { flex: 1, padding: 10, justifyContent: 'space-between' },
    title: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
    instructor: { fontSize: 13, color: '#34495e', marginTop: 4 },
    description: { fontSize: 12, color: '#7f8c8d', marginTop: 4 },
    bookmarkBtn: { alignSelf: 'flex-end', marginTop: 5, padding: 5 }
});
