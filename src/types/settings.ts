export interface Settings {
  theme: 'dark' | 'light';
  accentColor: string;
  visibleWidgets: string[];
  weatherUnit: 'metric' | 'imperial';
  weatherLocation: string;
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  settingsOpen: boolean;
}
