import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Alert, ScrollView, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { logout, updateProfileThunk } from '../../store/authSlice';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
    const user = useSelector((state: RootState) => state.auth.user);
    const dispatch = useDispatch<AppDispatch>();
    const [isUpdating, setIsUpdating] = useState(false);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'We need camera roll permissions to change your profile picture.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            const selectedUri = result.assets[0].uri;
            setIsUpdating(true);
            try {
                await dispatch(updateProfileThunk({ avatar: selectedUri })).unwrap();
                Alert.alert('Success', 'Profile picture updated');
            } catch (error) {
                Alert.alert('Error', 'Failed to update profile picture');
            } finally {
                setIsUpdating(false);
            }
        }
    };

    if (!user) return (
        <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3498db" />
        </View>
    );


    const avatarUri = typeof user.avatar === 'object' && user.avatar !== null ? (user.avatar as any).uri : user.avatar;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >

                <View style={styles.headerCard}>
                    <TouchableOpacity onPress={pickImage} style={styles.avatarWrapper}>
                        <Image
                            source={{ uri: avatarUri || 'https://picsum.photos/200' }}
                            style={styles.avatar}
                        />
                        <View style={styles.editBadge}>
                            <Text style={styles.editIcon}>✎</Text>
                        </View>
                        {isUpdating && (
                            <View style={styles.loadingOverlay}>
                                <ActivityIndicator color="#fff" />
                            </View>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.username}>{user.username}</Text>
                    <Text style={styles.email}>{user.email}</Text>

                    <View style={styles.badgeRow}>
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleText}>Pro Student</Text>
                        </View>
                    </View>
                </View>


                <View style={styles.statsContainer}>
                    <View style={[styles.statBox, { backgroundColor: '#e3f2fd' }]}>
                        <Text style={[styles.statValue, { color: '#1976d2' }]}>{user.enrolledCount || 0}</Text>
                        <Text style={styles.statLabel}>Courses</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: '#e8f5e9' }]}>
                        <Text style={[styles.statValue, { color: '#2e7d32' }]}>{user.progress || 0}%</Text>
                        <Text style={styles.statLabel}>Success</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: '#fff3e0' }]}>
                        <Text style={[styles.statValue, { color: '#f57c00' }]}>12</Text>
                        <Text style={styles.statLabel}>Certificates</Text>
                    </View>
                </View>

                <View style={styles.menuCard}>
                    <Text style={styles.menuTitle}>Account Settings</Text>

                    <TouchableOpacity style={styles.menuItem} onPress={pickImage}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#fdf2f2' }]}>
                            <Text style={{ fontSize: 18 }}>🖼</Text>
                        </View>
                        <Text style={styles.menuText}>Change Avatar</Text>
                        <Text style={styles.menuArrow}>→</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={() => require('../../utils/notifications').sendTestNotification()}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#fff7ed' }]}>
                            <Text style={{ fontSize: 18 }}>🔔</Text>
                        </View>
                        <Text style={styles.menuText}>Test Notifications</Text>
                        <Text style={styles.menuArrow}>→</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#f0f4ff' }]}>
                            <Text style={{ fontSize: 18 }}>🔒</Text>
                        </View>
                        <Text style={styles.menuText}>Security</Text>
                        <Text style={styles.menuArrow}>→</Text>
                    </TouchableOpacity>


                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { padding: 20, paddingBottom: 40 },
    headerCard: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 30,
        alignItems: 'center',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        marginBottom: 25
    },
    avatarWrapper: {
        width: 120,
        height: 120,
        borderRadius: 60,
        marginBottom: 20,
        position: 'relative'
    },
    avatar: { width: '100%', height: '100%', borderRadius: 60 },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#3498db',
        width: 34,
        height: 34,
        borderRadius: 17,
        borderWidth: 4,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center'
    },
    editIcon: { color: '#fff', fontSize: 14, fontWeight: '900' },
    loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 60, justifyContent: 'center', alignItems: 'center' },
    username: { fontSize: 24, fontWeight: '800', color: '#2c3e50', marginBottom: 5 },
    email: { fontSize: 14, color: '#95a5a6', marginBottom: 15 },
    badgeRow: { flexDirection: 'row' },
    roleBadge: { backgroundColor: '#3498db15', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
    roleText: { color: '#3498db', fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
    statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
    statBox: { flex: 1, marginHorizontal: 5, padding: 15, borderRadius: 20, alignItems: 'center' },
    statValue: { fontSize: 20, fontWeight: '800', marginBottom: 2 },
    statLabel: { fontSize: 12, fontWeight: '600', color: '#7f8c8d' },
    menuCard: { backgroundColor: '#fff', borderRadius: 30, padding: 25, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
    menuTitle: { fontSize: 18, fontWeight: '800', color: '#2c3e50', marginBottom: 20 },
    menuItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, paddingVertical: 5 },
    menuIconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    menuText: { fontSize: 16, fontWeight: '700', color: '#34495e', flex: 1 },
    menuArrow: { color: '#bdc3c7', fontSize: 18, fontWeight: '800' }
});
