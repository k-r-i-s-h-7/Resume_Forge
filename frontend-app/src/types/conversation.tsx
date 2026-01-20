

export interface ConversationMessage {
  role: string;
  content: string;
  timestamp?: string;
}
export interface ConversationData {
  session_id: string;
  user_id: string;
  meta: {
    resume?: string;
    job_description?: string;
    created_at?: string;
  };
  conversation_history: ConversationMessage[];
  created_at?: string;
  updated_at?: string;
}
