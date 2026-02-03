
export interface Task {
  id: number;
  name: string;
  description: string;
  shortDesc: string;
}

export interface Validation {
  leaderName: string;
  timestamp: number;
  dateTime?: string; // User-selected completion time
  screenshotUrl?: string; // Optional proof link
}

export interface Player {
  id: string;
  rsn: string;
  currentTaskId: number;
  validations: Record<number, Validation>; // taskId -> Validation
  isFinished: boolean;
  color: string; // Hex code or tailwind class
}

export interface Leader {
  name: string;
  password: string;
}
