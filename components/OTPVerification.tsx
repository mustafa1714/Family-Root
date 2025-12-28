import React, { useState, useEffect } from 'react';
import { backend } from '../services/backend';
import { Button, Input, Card } from './UIComponents';
import { User } from '../types';

interface OTPProps {
  user: User;
  onSuccess: () => void;
}

export const OTPVerification: React.FC<OTPProps> = ({ user, onSuccess }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0); // 0 means can resend
  const [message, setMessage] = useState<{type: 'success' | 'info', text: string} | null>(null);

  // Timer logic
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 4) {
      setError('الرجاء إدخال الرمز المكون من 4 أرقام');
      return;
    }

    setLoading(true);
    setError('');
    setMessage(null);

    try {
      await backend.verifyOTP(user.id, code);
      onSuccess();
      // Keep loading until component unmounts/redirects
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    
    setLoading(true);
    setError('');
    setMessage(null);
    
    try {
      await backend.resendOTP(user.id, user.email);
      setResendTimer(60); // Start 60s cooldown
      setMessage({ type: 'success', text: 'تم إرسال رمز جديد إلى بريدك الإلكتروني.' });
    } catch (e: any) {
      setError('فشل إرسال الرمز. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md text-center animate-fade-in-up">
        <div className="mb-6">
           <div className="w-16 h-16 bg-primary-100 rounded-full mx-auto flex items-center justify-center text-3xl mb-4">🔐</div>
           <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">تفعيل الحساب</h2>
           <p className="text-gray-500">
             تم إرسال رمز التحقق إلى: <br/> 
             <span className="font-semibold text-gray-800 dark:text-gray-300 dir-ltr">{user.email}</span>
           </p>
        </div>
        
        {message && (
          <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="relative">
            <Input 
              label="رمز التحقق (OTP)" 
              placeholder="----" 
              className="text-center text-3xl tracking-[1em] font-mono h-14" 
              value={code} 
              onChange={e => {
                const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                setCode(val);
                if(error) setError('');
              }}
              maxLength={4}
              autoFocus
            />
            {error && <p className="absolute -bottom-6 w-full text-center text-xs text-red-500 font-semibold">{error}</p>}
          </div>
          
          <Button type="submit" className="w-full text-lg h-12" isLoading={loading}>
            تأكيد وتفعيل
          </Button>
        </form>
        
        <div className="mt-8 border-t border-gray-100 dark:border-gray-700 pt-6">
          <p className="text-sm text-gray-500 mb-2">لم يصلك الرمز؟</p>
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
              : 'إعادة إرسال الرمز'}
          </button>
        </div>
      </Card>
    </div>
  );
};