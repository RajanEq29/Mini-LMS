import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { initializeAuth, logout } from '../store/authSlice';
import { View, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { scheduleInactivityReminder } from '../utils/notifications';

// Import screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import CourseListScreen from '../screens/main/CourseListScreen';
import CourseDetailsScreen from '../screens/main/CourseDetailsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import WebViewScreen from '../screens/main/WebViewScreen';

export type RootStackParamList = {
    MainTabs: undefined;
    CourseDetails: { courseId: string };
    WebView: { url: string; title: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStackList = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
    <AuthStackList.Navigator screenOptions={{ headerShown: false }}>
        <AuthStackList.Screen name="Login" component={LoginScreen} />
        <AuthStackList.Screen name="Register" component={RegisterScreen} />
    </AuthStackList.Navigator>
);

const LogoutButton = () => {
    const dispatch = useDispatch<AppDispatch>();
    return (
        <TouchableOpacity
            onPress={() => dispatch(logout())}
            style={{ marginRight: 20, backgroundColor: '#f8f9fa', padding: 8, borderRadius: 12, borderWidth: 1, borderColor: '#eee' }}
            activeOpacity={0.7}
        >
            <Text style={{ color: '#ff6b6b', fontWeight: '800', fontSize: 13 }}>Logout</Text>
        </TouchableOpacity>
    );
};

const MainTabs = () => {
    const dispatch = useDispatch<AppDispatch>();
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopWidth: 0,
                    elevation: 10,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 10,
                    height: 60,
                    paddingBottom: 10
                },
                tabBarActiveTintColor: '#3498db',
                tabBarInactiveTintColor: '#bdc3c7',
                tabBarLabelStyle: { fontWeight: '700', fontSize: 12 },
                headerStyle: { backgroundColor: '#fff', elevation: 0, shadowOpacity: 0 },
                headerTitleStyle: { fontWeight: '800', color: '#2c3e50', fontSize: 20 },
            }}
        >
            <Tab.Screen
                name="Courses"
                component={CourseListScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>📚</Text>,
                    headerShown: false  // We use custom header in CourseLi
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>👤</Text>,
                    headerRight: () => <LogoutButton />
                }}
            />
        </Tab.Navigator>
    );
};

const AppStack = () => (
    <Stack.Navigator>
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="CourseDetails" component={CourseDetailsScreen} />
        <Stack.Screen name="WebView" component={WebViewScreen} />
    </Stack.Navigator>
);

const AppNavigator = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { token, isInitialized } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        dispatch(initializeAuth());
        scheduleInactivityReminder();
    }, [dispatch]);

    if (!isInitialized) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {token ? <AppStack /> : <AuthStack />}
        </NavigationContainer>
    );
};

export default AppNavigator;
