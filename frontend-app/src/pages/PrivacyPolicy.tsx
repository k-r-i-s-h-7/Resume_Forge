import React from 'react';
import { Shield } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 md:p-12">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Shield className="text-blue-600 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Privacy Policy</h1>
            <p className="text-slate-500 mt-1">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="prose prose-slate max-w-none text-slate-600 space-y-6">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">1. Information We Collect</h2>
            <p>
              When you use ResumeForge, we collect information you provide directly to us, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li><strong>Account Information:</strong> Email address and authentication data via Supabase.</li>
              <li><strong>Resume Data:</strong> PDF parsing results, work history, and text data uploaded for analysis.</li>
              <li><strong>Audio Recordings:</strong> Voice data transmitted during AI mock interviews.</li>
              <li><strong>Payment Information:</strong> Processed securely by Razorpay. We do not store full credit card details.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">2. How We Use Voice & Audio Data</h2>
            <p>
              Your privacy is paramount. Audio transmitted during mock interviews is sent securely to our backend servers for immediate speech-to-text processing and tonal analysis. 
              <strong> We do not permanently store your raw audio files.</strong> Once the inference is complete and the transcription is generated, the temporary audio chunks are immediately discarded from our servers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">3. Data Retention and Deletion (GDPR / CCPA)</h2>
            <p>
              You have the right to request the deletion of your personal data at any time. We retain interview transcripts and resume context only as long as your account is active to provide you with historical performance metrics.
              If you delete your account, all associated database records (transcripts, scores, resumes) are hard-deleted within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">4. Third-Party Services</h2>
            <p>
              We employ third-party companies to process data on our behalf:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li><strong>Supabase:</strong> For identity management and database hosting.</li>
              <li><strong>Razorpay:</strong> For secure payment processing.</li>
              <li><strong>OpenAI / LLM Providers:</strong> For generating feedback text and processing resume data.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">5. Contact Us</h2>
            <p>
              If you have questions regarding this Privacy Policy or wish to exercise your data rights, please contact us at privacy@resumeforge.ai.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
