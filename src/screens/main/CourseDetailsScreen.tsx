import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, SafeAreaView, StatusBar, Dimensions } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { enrollInCourseThunk } from '../../store/authSlice';

const { width } = Dimensions.get('window');

export default function CourseDetailsScreen({ route, navigation }: any) {
    const { courseId } = route.params;
    const dispatch = useDispatch<AppDispatch>();
    const { courses, instructors } = useSelector((state: RootState) => state.courses);
    const user = useSelector((state: RootState) => state.auth.user);
    const [isEnrolling, setIsEnrolling] = useState(false);

    const course = courses.find(c => c.id === courseId);
    const instructor = instructors.find(i => i.id === course?.instructorId);

    if (!course) return (
        <View style={styles.centerContainer}>
            <Text>Course not found</Text>
        </View>
    );

    const handleEnroll = async () => {
        setIsEnrolling(true);
        try {
            await dispatch(enrollInCourseThunk()).unwrap();
            navigation.navigate('WebView', { url: 'https://example.com', title: course.title });
        } catch (error) {
            console.error('Enrollment failed', error);
        } finally {
            setIsEnrolling(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: (typeof course.thumbnail === 'object' ? (course.thumbnail as any).uri : course.thumbnail) || 'https://picsum.photos/800/600' }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.contentCard}>
                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryText}>{course.category || 'Course'}</Text>
                    </View>
                    <Text style={styles.title}>{course.title}</Text>

                    <View style={styles.instructorRow}>
                        <View style={styles.instructorAvatar}>
                            <Text style={styles.avatarInitial}>
                                {instructor?.name?.[0] || 'U'}
                            </Text>
                        </View>
                        <View>
                            <Text style={styles.instructorName}>{instructor?.name || 'Unknown Instructor'}</Text>
                            <Text style={styles.instructorTitle}>Senior Educator</Text>
                        </View>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statIcon}>⏱</Text>
                            <Text style={styles.statLabel}>12 Hours</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statIcon}>📹</Text>
                            <Text style={styles.statLabel}>24 Lessons</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statIcon}>⭐</Text>
                            <Text style={styles.statLabel}>4.8 Rating</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>About this course</Text>
                    <Text style={styles.description}>{course.description}</Text>

                    <View style={styles.priceSection}>
                        <View>
                            <Text style={styles.priceLabel}>Price</Text>
                            <Text style={styles.priceValue}>${course.price}</Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.enrollButton, isEnrolling && styles.buttonDisabled]}
                            onPress={handleEnroll}
                            disabled={isEnrolling}
                        >
                            <Text style={styles.enrollButtonText}>
                                {isEnrolling ? 'Loading...' : 'Enroll Now'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
    imageContainer: { width: width, height: 300, position: 'relative' },
    image: { width: '100%', height: '100%' },
    backButton: { position: 'absolute', top: 50, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
    backIcon: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    contentCard: { backgroundColor: '#fff', borderTopLeftRadius: 40, borderTopRightRadius: 40, marginTop: -40, padding: 30, minHeight: 600 },
    categoryBadge: { backgroundColor: '#e3f2fd', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start', marginBottom: 15 },
    categoryText: { color: '#3498db', fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
    title: { fontSize: 28, fontWeight: '800', color: '#2c3e50', marginBottom: 20, lineHeight: 36 },
    instructorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
    instructorAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#3498db', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    avatarInitial: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    instructorName: { fontSize: 18, fontWeight: '700', color: '#2c3e50' },
    instructorTitle: { fontSize: 14, color: '#7f8c8d' },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f8f9fa', borderRadius: 20, padding: 20, marginBottom: 30 },
    statItem: { alignItems: 'center', flex: 1 },
    statIcon: { fontSize: 20, marginBottom: 5 },
    statLabel: { fontSize: 13, fontWeight: '600', color: '#7f8c8d' },
    sectionTitle: { fontSize: 22, fontWeight: '700', color: '#2c3e50', marginBottom: 15 },
    description: { fontSize: 16, color: '#546e7a', lineHeight: 26, marginBottom: 40 },
    priceSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: '#eee', paddingTop: 20 },
    priceLabel: { fontSize: 14, color: '#7f8c8d', fontWeight: '600' },
    priceValue: { fontSize: 28, fontWeight: '800', color: '#2ecc71' },
    enrollButton: { backgroundColor: '#3498db', paddingVertical: 18, paddingHorizontal: 40, borderRadius: 15, elevation: 4, shadowColor: '#3498db', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    buttonDisabled: { backgroundColor: '#a5d8ff', shadowOpacity: 0 },
    enrollButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' }
});
