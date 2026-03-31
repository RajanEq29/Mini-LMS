import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Image, TextInput, Alert, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { logout, updateProfilePicture } from '../../store/authSlice';

export default function ProfileScreen() {
    const user = useSelector((state: RootState) => state.auth.user);
    const dispatch = useDispatch<AppDispatch>();

    const [newAvatarUrl, setNewAvatarUrl] = useState('');

    const handleLogout = () => {
        dispatch(logout());
    };

    const handleUpdateAvatar = () => {
        if (newAvatarUrl) {
            dispatch(updateProfilePicture(newAvatarUrl));
            setNewAvatarUrl('');
            Alert.alert('Success', 'Profile picture updated');
        }
    };

    if (!user) return <View style={styles.container}><Text>No user data</Text></View>;

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <Image
                    source={{ uri: user.avatar || 'https://via.placeholder.com/150' }}
                    style={styles.avatar}
                />
                <Text style={styles.username}>{user.username}</Text>
                <Text style={styles.email}>{user.email}</Text>
            </View>

            <View style={styles.statsContainer}>
                <Text style={styles.sectionTitle}>Your Statistics</Text>
                <Text style={styles.statText}>Courses Enrolled: {user.enrolledCount || 0}</Text>
                <Text style={styles.statText}>Overall Progress: {user.progress || 0}%</Text>
            </View>

            <View style={styles.updateContainer}>
                <Text style={styles.sectionTitle}>Update Profile Picture</Text>
                <TextInput
                    style={styles.input}
                    placeholder="New Image URL"
                    value={newAvatarUrl}
                    onChangeText={setNewAvatarUrl}
                />
                <Button title="Update Avatar" onPress={handleUpdateAvatar} />
            </View>

            <View style={{ marginTop: 40 }}>
                <Button title="Logout" color="red" onPress={handleLogout} />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
    header: { alignItems: 'center', marginBottom: 30 },
    avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 15, backgroundColor: '#eee' },
    username: { fontSize: 24, fontWeight: 'bold' },
    email: { fontSize: 16, color: 'gray' },
    statsContainer: { marginBottom: 30, padding: 15, backgroundColor: '#f9f9f9', borderRadius: 8 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
    statText: { fontSize: 16, marginBottom: 5 },
    updateContainer: { marginBottom: 30 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10 }
});
