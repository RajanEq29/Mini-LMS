import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { initializeAuth } from '../store/authSlice';
import { View, ActivityIndicator } from 'react-native';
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

const MainTabs = () => (
    <Tab.Navigator>
        <Tab.Screen name="Courses" component={CourseListScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
);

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
