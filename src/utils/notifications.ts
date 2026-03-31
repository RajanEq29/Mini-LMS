import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export async function requestNotificationPermissions() {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    return finalStatus === 'granted';
}

export async function checkBookmarkThreshold(count: number) {
    if (count >= 5) {
        const alreadyNotified = await AsyncStorage.getItem('bookmark_threshold_notified');
        if (alreadyNotified === 'true') return;

        const hasPermission = await requestNotificationPermissions();
        if (hasPermission) {
            await AsyncStorage.setItem('bookmark_threshold_notified', 'true');
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "Achievement Unlocked! 🏆",
                    body: "You've bookmarked 5 courses. Ready to start learning?",
                    sound: true,
                    priority: Notifications.AndroidNotificationPriority.MAX,
                },
                trigger: null,
            });
        }
    }
}

export async function sendEnrollmentNotification(courseTitle: string) {
    const hasPermission = await requestNotificationPermissions();
    if (hasPermission) {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Enrolled Successfully! 🎉",
                body: `You are now enrolled in "${courseTitle}". Happy learning!`,
                sound: true,
                data: { courseTitle },
            },
            trigger: null,
        });
    }
}

export async function sendTestNotification() {
    const hasPermission = await requestNotificationPermissions();
    if (hasPermission) {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Test Notification 👋",
                body: "If you see this, your notifications are working perfectly!",
                sound: true,
            },
            trigger: null,
        });
    }
}

export async function scheduleInactivityReminder() {
    const hasPermission = await requestNotificationPermissions();
    if (hasPermission) {

        await Notifications.cancelAllScheduledNotificationsAsync();


        await Notifications.scheduleNotificationAsync({
            content: {
                title: "We miss you! 👋",
                body: "It's been a day! Continue your learning journey.",
                data: { url: 'Courses' },
            },
            trigger: {
                seconds: 24 * 60 * 60,
            },
        });
    }
}
