import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, Image, TouchableOpacity, ActivityIndicator, StatusBar, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { fetchCatalog, toggleBookmarkThunk, loadBookmarks, Course } from '../../store/courseSlice';
import { checkBookmarkThreshold } from '../../utils/notifications';

export default function CourseListScreen({ navigation }: any) {
    const dispatch = useDispatch<AppDispatch>();
    const { courses, instructors, bookmarks, loading } = useSelector((state: RootState) => state.courses);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    // console.log(courses);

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
        const isBookmarked = bookmarks.includes(item.id);

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('CourseDetails', { courseId: item.id })}
            >
                <Image
                    source={{
                        uri: item.thumbnail || 'https://picsum.photos/400/300'
                    }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                />
                <View style={styles.content}>
                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryText}>{item.category || 'Course'}</Text>
                    </View>
                    <Text style={styles.title} numberOfLines={2}>{item.title}</Text>

                    <View style={styles.metaRow}>
                        <Text style={styles.price}>${item.price}</Text>
                        <TouchableOpacity
                            onPress={() => dispatch(toggleBookmarkThunk(item.id))}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Text style={[styles.bookmarkIcon, { color: isBookmarked ? '#e74c3c' : '#bdc3c7' }]}>
                                {isBookmarked ? '♥' : '♡'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }, [bookmarks, dispatch, navigation]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Discover Courses</Text>
                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search for anything..."
                        value={search}
                        onChangeText={setSearch}
                        placeholderTextColor="#95a5a6"
                    />
                </View>
            </View>

            {loading && !refreshing && courses.length === 0 ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3498db" />
                </View>
            ) : (
                <FlatList
                    data={filteredCourses}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    header: { padding: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, marginBottom: 10 },
    headerTitle: { fontSize: 28, fontWeight: '800', color: '#2c3e50', marginBottom: 15, marginTop: 20 },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f3f5', borderRadius: 15, paddingHorizontal: 15 },
    searchIcon: { fontSize: 16, marginRight: 10 },
    searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, color: '#2c3e50' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { padding: 20, paddingBottom: 40 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        marginBottom: 20,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    thumbnail: { width: '100%', height: 180, backgroundColor: '#eee' },
    content: { padding: 15 },
    categoryBadge: { backgroundColor: '#e3f2fd', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 8 },
    categoryText: { color: '#3498db', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
    title: { fontSize: 18, fontWeight: '700', color: '#2c3e50', marginBottom: 10, lineHeight: 24 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
    price: { fontSize: 20, fontWeight: '800', color: '#2ecc71' },
    bookmarkIcon: { fontSize: 24 }
});
