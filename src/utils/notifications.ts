import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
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

let bookmarkNotified = false;

export async function checkBookmarkThreshold(count: number) {
    if (count >= 5 && !bookmarkNotified) {
        const hasPermission = await requestNotificationPermissions();
        if (hasPermission) {
            bookmarkNotified = true;
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "Achievement Unlocked! 🏆",
                    body: "You've bookmarked 5 courses. Ready to start learning?",
                },
                trigger: null, // trigger immediately
            });
        }
    }
}

export async function scheduleInactivityReminder() {
    const hasPermission = await requestNotificationPermissions();
    if (hasPermission) {
        // Cancel any existing previously scheduled reminder to reset timer
        await Notifications.cancelAllScheduledNotificationsAsync();

        // Schedule new reminder for 24 hours from now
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
