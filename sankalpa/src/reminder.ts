import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const kind: 'notification' | 'calendar' = 'notification';
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });

/** Returns false when the person has not allowed notifications. The text never reveals the vow. */
export async function setReminder(time: string | null): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!time) return true;
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('daily', { name: 'Daily practice', importance: Notifications.AndroidImportance.DEFAULT });
  if (!(await Notifications.requestPermissionsAsync()).granted) return false;
  const [hour, minute] = time.split(':').map(Number);
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Time for your practice', body: 'A few quiet minutes, whenever you are ready.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
  });
  return true;
}
export const calendarLink = (_time: string) => '';
