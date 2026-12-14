import { getAllReminderSettings, shouldNotify, markAsNotified, sendNotification } from '../db/reminders';
import { getPerson } from '../db';

export async function checkAndSendReminders(): Promise<void> {
  try {
    const hasPermission = 'Notification' in window && Notification.permission === 'granted';
    if (!hasPermission) return;

    const allSettings = await getAllReminderSettings();

    for (const settings of allSettings) {
      if (await shouldNotify(settings)) {
        const person = await getPerson(settings.personId);
        if (person) {
          await sendNotification(person.name);
          await markAsNotified(settings.personId);
        }
      }
    }
  } catch (error) {
    console.error('Failed to check reminders:', error);
  }
}
