export interface MeetingData {
  title: string;
  date: string;
  transcript: string;
  summary: string;
  keyPoints: string[];
  actionItems: string[];
  decisions: string[];
}

export enum AppState {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
