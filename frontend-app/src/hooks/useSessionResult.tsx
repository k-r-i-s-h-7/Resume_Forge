// src/hooks/useSessionResults.ts
import { useState, useEffect } from 'react';
import { supabase } from '@/utils/SupabaseClient';

export interface QuestionBreakdown {
  Question: string;
  ExpectedAnswer: string;
  MainFlaw: string;
  ConfidenceBehavior: string;
}

export interface Review {
  session_id: string;
  confidence: number;
  rating: number;
  knowledge: number;
  selected: string; // "Yes" or "No"
  note: string;
  created_at: string;
  question_breakdown: QuestionBreakdown[];
}

export const useSessionResults = (
  sessionId: string | undefined, 
  userId: string, 
  initialData?: Review
) => {
  const [review, setReview] = useState<Review | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);
  
  const serverUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  useEffect(() => {
    // If we have initial data (passed from navigation state), use it and skip fetch
    if (initialData) {
      setReview(initialData);
      setLoading(false);
      return;
    }

    if (!sessionId) {
      setError("No session ID provided");
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      setError(null);

      try {
        const formdata = new FormData();
        formdata.append('session_id', sessionId);
        formdata.append('user_id', userId);

        const sessionResponse = await supabase.auth.getSession();
        const accessToken = sessionResponse.data.session?.access_token;

        const res = await fetch(`${serverUrl}/end_session`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          },
          body: formdata,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data?.detail || "Error fetching session results");
        }

        const resultData = await res.json();

        // Transform API response (PascalCase/Mixed) to Clean Review Interface (camelCase)
        const transformedReview: Review = {
          session_id: sessionId,
          confidence: resultData.Confidence || 0,
          rating: resultData.Rating || 0,
          knowledge: resultData.Knowledge || 0,
          selected: (resultData.Selected === true || resultData.Selected === "true" || resultData.Selected === "Yes") ? "Yes" : "No",
          note: resultData.Feedback || "",
          created_at: new Date().toISOString(), // Use API date if available, else current
          question_breakdown: resultData.QuestionBreakdown || []
        };

        setReview(transformedReview);
      } catch (err: any) {
        console.error('Error fetching results:', err);
        setError(err.message || 'Failed to load interview results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [sessionId, userId, initialData, serverUrl]);

  return { review, loading, error };
};