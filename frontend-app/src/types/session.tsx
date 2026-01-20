export interface SessionData {
  sessionId: string | null;
  resumeFile: File | null;
  resumeUploaded: boolean;
  jobDescription: string;
  previousResume: any | null;
  remainingSessions: number;
}
