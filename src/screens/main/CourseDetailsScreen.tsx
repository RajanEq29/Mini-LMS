import React from 'react';
import { View, Text, StyleSheet, Image, Button, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { toggleBookmark } from '../../store/courseSlice';

export default function CourseDetailsScreen({ route, navigation }: any) {
    const { courseId } = route.params;
    const dispatch = useDispatch<AppDispatch>();
    const course = useSelector((state: RootState) => state.courses.courses.find(c => c.id === courseId));
    const bookmarks = useSelector((state: RootState) => state.courses.bookmarks);
    const instructor = useSelector((state: RootState) => state.courses.instructors.find(i => i.id === course?.instructorId));

    if (!course) {
        return <View style={styles.container}><Text>Course not found</Text></View>;
    }

    const isBookmarked = bookmarks.includes(course.id);

    const handleEnroll = () => {
        Alert.alert('Congratulations!', `You have successfully enrolled in ${course.title}.`);
        // Ideally dispatch an action to update user enrolledCount here
    };

    const openContent = () => {
        navigation.navigate('WebView', { courseId: course.id, title: course.title });
    };

    return (
        <ScrollView style={styles.container}>
            <Image source={{ uri: course.thumbnail }} style={styles.thumbnail} />
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title}>{course.title}</Text>
                    <TouchableOpacity onPress={() => dispatch(toggleBookmark(course.id))}>
                        <Text style={{ fontSize: 24, color: isBookmarked ? '#e74c3c' : '#7f8c8d' }}>
                            {isBookmarked ? '♥' : '♡'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {instructor && (
                    <View style={styles.instructorSection}>
                        <Image source={{ uri: instructor.picture }} style={styles.instructorPic} />
                        <Text style={styles.instructorName}>{instructor.name}</Text>
                    </View>
                )}

                <Text style={styles.price}>${course.price}</Text>
                <Text style={styles.category}>Category: {course.category}</Text>
                <Text style={styles.description}>{course.description}</Text>

                <View style={styles.actions}>
                    <Button title="Enroll Now" onPress={handleEnroll} color="#27ae60" />
                    <View style={{ height: 10 }} />
                    <Button title="View Course Content" onPress={openContent} />
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    thumbnail: { width: '100%', height: 250, backgroundColor: '#eee' },
    content: { padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    title: { fontSize: 24, fontWeight: 'bold', flex: 1, marginRight: 10 },
    instructorSection: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 15 },
    instructorPic: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
    instructorName: { fontSize: 16, color: '#34495e', fontWeight: '500' },
    price: { fontSize: 20, fontWeight: 'bold', color: '#27ae60', marginBottom: 10 },
    category: { fontSize: 14, color: '#7f8c8d', marginBottom: 15, textTransform: 'capitalize' },
    description: { fontSize: 16, lineHeight: 24, color: '#2c3e50', marginBottom: 30 },
    actions: { marginTop: 10 }
});
