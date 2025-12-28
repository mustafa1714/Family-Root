import React, { useState, useEffect } from 'react';
import { backend } from '../services/backend';
import { Button, Card } from './UIComponents';
import { User } from '../types';

interface EmailVerificationProps {
  user: User;
}

export const EmailVerification: React.FC<EmailVerificationProps> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Poll for verification periodically
  useEffect(() => {
    const interval = setInterval(async () => {
      await backend.checkEmailVerified();
    }, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleCheckNow = async () => {
    setLoading(true);
    try {
      const verified = await backend.checkEmailVerified();
      if (verified) {
         setMessage({ type: 'success', text: 'تم التحقق بنجاح! جاري تحويلك...' });
         // App.tsx state listener will automatically switch view
      } else {
         setMessage({ type: 'error', text: 'لم يتم التحقق بعد. الرجاء النقر على الرابط في بريدك الإلكتروني.' });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setLoading(true);
    setMessage(null);
    try {
      await backend.resendVerificationEmail();
      setResendTimer(60);
      setMessage({ type: 'success', text: 'تم إرسال رابط تفعيل جديد.' });
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'فشل إرسال الرابط.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md text-center animate-fade-in-up">
        <div className="mb-6">
           <div className="w-20 h-20 bg-primary-100 rounded-full mx-auto flex items-center justify-center text-4xl mb-4">📧</div>
           <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">تأكيد البريد الإلكتروني</h2>
           <p className="text-gray-500 mb-4">
             لقد أرسلنا رابط تفعيل إلى: <br/> 
             <span className="font-semibold text-gray-800 dark:text-gray-300 dir-ltr">{user.email}</span>
           </p>
           <p className="text-sm text-gray-400">
             الرجاء مراجعة صندوق الوارد (أو البريد المهمل) والنقر على الرابط لتفعيل حسابك.
           </p>
        </div>
        
        {message && (
          <div className={`mb-6 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <div className="space-y-4">
          <Button onClick={handleCheckNow} className="w-full h-12" isLoading={loading}>
            لقد قمت بتفعيل الحساب
          </Button>

          <button 
            onClick={handleResend} 
            disabled={resendTimer > 0 || loading}
            className={`text-sm font-bold transition-colors ${
              resendTimer > 0 || loading 
              ? 'text-gray-400 cursor-not-allowed' 
              : 'text-primary-600 hover:text-primary-700 hover:underline'
            }`}
          >
            {resendTimer > 0 
              ? `إعادة الإرسال خلال ${resendTimer} ثانية` 
              : 'لم يصلني الرابط؟ إعادة الإرسال'}
          </button>
        </div>
        
        <div className="mt-8 border-t border-gray-100 dark:border-gray-700 pt-4">
           <button onClick={() => backend.logout()} className="text-sm text-red-500 hover:underline">
             تسجيل الخروج
           </button>
        </div>
      </Card>
    </div>
  );
};