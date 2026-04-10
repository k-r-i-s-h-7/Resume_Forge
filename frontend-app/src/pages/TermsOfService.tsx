import React from 'react';
import { Shield } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 md:p-12">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
            <Shield className="text-slate-600 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Terms of Service</h1>
            <p className="text-slate-500 mt-1">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="prose prose-slate max-w-none text-slate-600 space-y-6">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing and using ResumeForge, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">2. Description of Service</h2>
            <p>
              ResumeForge provides AI-powered interview simulation and resume analysis tools. We do not guarantee employment, specific interview results, or the absolute accuracy of the AI-generated feedback.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">3. Payments and Subscriptions</h2>
            <p>
              All payments are processed securely via Razorpay. Subscriptions are billed in advance on a recurring basis. You may cancel your subscription at any time, but no refunds will be issued for partial billing periods unless legally mandated.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">4. Acceptable Use</h2>
            <p>
              You agree not to use the service to:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Upload malicious code, viruses, or illegal material.</li>
              <li>Attempt to reverse-engineer or manipulate our AI models.</li>
              <li>Share your account credentials with unauthorized third parties.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">5. Disclaimer of Liability</h2>
            <p>
              The service is provided "as is" and "as available". To the maximum extent permitted by law, ResumeForge shall not be liable for any indirect, incidental, or consequential damages resulting from your use of the platform.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
