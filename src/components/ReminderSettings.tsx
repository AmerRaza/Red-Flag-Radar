import { useState, useEffect } from 'react';
import { getReminderSettings, updateReminderSettings, requestNotificationPermission } from '../db/reminders';

interface ReminderSettingsProps {
  personId: string;
  personName: string;
}

export default function ReminderSettings({ personId, personName: _personName }: ReminderSettingsProps) {
  const [enabled, setEnabled] = useState(false);
  const [intervalDays, setIntervalDays] = useState(7);
  const [hasPermission, setHasPermission] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadSettings();
    checkPermission();
  }, [personId]);

  const loadSettings = async () => {
    const settings = await getReminderSettings(personId);
    setEnabled(settings.enabled);
    setIntervalDays(settings.intervalDays);
  };

  const checkPermission = async () => {
    const permission = await requestNotificationPermission();
    setHasPermission(permission);
  };

  const handleToggle = async () => {
    if (!enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        alert('Please enable notifications in your browser settings to use reminders.');
        return;
      }
    }

    const newEnabled = !enabled;
    setEnabled(newEnabled);
    
    await updateReminderSettings({
      personId,
      enabled: newEnabled,
      intervalDays,
      lastNotified: null,
    });
  };

  const handleIntervalChange = async (days: number) => {
    setIntervalDays(days);
    await updateReminderSettings({
      personId,
      enabled,
      intervalDays: days,
      lastNotified: null,
    });
  };

  return (
    <div className="bg-white rounded-xl p-4 border border-ink/10">
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="flex items-center justify-between w-full tap-target"
      >
        <span className="font-medium">Check-in reminders</span>
        <div className="flex items-center gap-2">
          {enabled && (
            <span className="text-xs text-teal bg-teal/10 px-2 py-1 rounded">
              On
            </span>
          )}
          <svg
            className={`w-5 h-5 transition-transform ${showSettings ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {showSettings && (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink/60">Enable reminders</span>
            <button
              onClick={handleToggle}
              className={`w-12 h-6 rounded-full transition-colors ${
                enabled ? 'bg-teal' : 'bg-ink/20'
              }`}
              aria-label={enabled ? 'Disable reminders' : 'Enable reminders'}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  enabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {enabled && (
            <div>
              <label className="text-sm text-ink/60 block mb-2">
                Remind me every
              </label>
              <div className="flex gap-2">
                {[3, 7, 14, 30].map((days) => (
                  <button
                    key={days}
                    onClick={() => handleIntervalChange(days)}
                    className={`flex-1 py-2 px-3 rounded-lg tap-target font-medium text-sm ${
                      intervalDays === days
                        ? 'bg-teal text-white'
                        : 'bg-ink/10 text-ink'
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
          )}

          {!hasPermission && (
            <p className="text-xs text-ink/60">
              Notifications are disabled in your browser settings.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
