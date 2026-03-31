import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useDispatch } from 'react-redux';
import { loginSuccess, authFailed } from '../../store/authSlice';
import apiClient from '../../api/axiosInstance';
import * as SecureStore from 'expo-secure-store';

export default function LoginScreen({ navigation }: any) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Please enter username and password');
            return;
        }
        setLoading(true);
        try {
            const response = await apiClient.post('/api/v1/users/login', {
                username,
                password,
            });
            const data = response.data.data;
            const user = data.user;
            const token = data.accessToken || data.token;

            await SecureStore.setItemAsync('auth_token', token);
            await SecureStore.setItemAsync('auth_user', JSON.stringify(user));

            dispatch(loginSuccess({ user, token }));
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Login failed';
            dispatch(authFailed(msg));
            Alert.alert('Login Error', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Sign in to continue your learning</Text>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Username</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your username"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            placeholderTextColor="#999"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your password"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                            placeholderTextColor="#999"
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, loading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        <Text style={styles.loginButtonText}>
                            {loading ? 'Signing in...' : 'Sign In'}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                            <Text style={styles.registerLink}>Register</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f4f7f6' },
    scrollContainer: { flexGrow: 1, justifyContent: 'center', padding: 20 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 32,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    title: { fontSize: 32, fontWeight: '800', color: '#2c3e50', marginBottom: 8, textAlign: 'center' },
    subtitle: { fontSize: 16, color: '#7f8c8d', marginBottom: 32, textAlign: 'center' },
    inputContainer: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '600', color: '#34495e', marginBottom: 8, marginLeft: 4 },
    input: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#e9ecef',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#2c3e50',
    },
    loginButton: {
        backgroundColor: '#3498db',
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 10,
        elevation: 4,
        shadowColor: '#3498db',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    buttonDisabled: { backgroundColor: '#a5d8ff', shadowOpacity: 0 },
    loginButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
    registerContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
    registerText: { color: '#7f8c8d', fontSize: 15 },
    registerLink: { color: '#3498db', fontSize: 15, fontWeight: '700' }
});
