import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { useStore } from '../store/useStore';

export class NotificationService {
    static async requestPermissions() {
        if (!useStore.getState().notificationsEnabled) return false;

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
            return false;
        }

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        return true;
    }

    static async scheduleInstanceNotification(instance: any, familyTitle: string, reminderDays: number) {
        if (!useStore.getState().notificationsEnabled) return null;

        const paymentDate = new Date(instance.nextPaymentDate);
        const triggerDate = new Date(paymentDate);
        triggerDate.setDate(paymentDate.getDate() - reminderDays);
        triggerDate.setHours(12, 0, 0, 0);

        // If trigger date is in the past, schedule for 1 minute from now for testing or ignore
        const now = new Date();
        if (triggerDate <= now) {
            // For past dates, we don't schedule or we could schedule for immediate if it's the same day
            // But usually we just don't schedule past notifications.
            if (paymentDate > now) {
                // If payment is future but trigger is past, notify now? 
                // Let's just skip for now to avoid spamming old notifications
                return null;
            }
            return null;
        }

        const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
                title: `Recordatorio de Pago: ${familyTitle}`,
                body: `Tu pago de $${instance.amount.toLocaleString('es-CO')} vence en ${reminderDays} día(s).`,
                data: { instanceId: instance.id },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: triggerDate,
            },
        });

        console.log(`[Notification] Scheduled: "${familyTitle}" for ${triggerDate.toLocaleString()}`);
        return notificationId;
    }

    static async cancelNotification(notificationId: string) {
        if (notificationId) {
            await Notifications.cancelScheduledNotificationAsync(notificationId);
            console.log(`[Notification] Canceled: ${notificationId}`);
        }
    }

    static async cancelAllForFamily(instances: any[]) {
        for (const instance of instances) {
            if (instance.notificationId) {
                await this.cancelNotification(instance.notificationId);
            }
        }
    }

    static async testNotification() {
        if (!useStore.getState().notificationsEnabled) {
            console.log('[Notification] Logic: Notifications are disabled in settings.');
            return null;
        }

        const trigger = new Date();
        trigger.setSeconds(trigger.getSeconds() + 5);

        const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
                title: "🔔 Notificación de Prueba",
                body: "¡Funciona! Esta es una notificación de prueba de Paydeck.",
                data: { test: true },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: trigger,
            },
        });

        console.log(`[Notification] Test scheduled for: ${trigger.toLocaleString()}`);
        return notificationId;
    }
}

