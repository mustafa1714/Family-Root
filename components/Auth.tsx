import React, { useState, useEffect } from 'react';
import { backend } from '../services/backend';
import { Button, Input, Card, Validators, resolveImage } from './UIComponents';
import { FamilySettings } from '../types';

interface AuthProps {
  onLoginSuccess: () => void;
  settings?: FamilySettings;
}

export const Auth: React.FC<AuthProps> = ({ onLoginSuccess, settings }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState<{[key: string]: string | null}>({});

  // Check URL params for email
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('email')) {
        setFormData(prev => ({
            ...prev,
            email: params.get('email') || ''
        }));
    }
  }, []);

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'email' && value) {
         setErrors(prev => ({ ...prev, email: Validators.email(value) }));
    } else {
         setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateAll = () => {
    const newErrors: any = {};
    newErrors.email = Validators.email(formData.email);
    if (!formData.password) newErrors.password = "كلمة المرور مطلوبة";
    
    // Clean up nulls
    Object.keys(newErrors).forEach(key => {
        if (newErrors[key] === null) delete newErrors[key];
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setLoading(true);
    setServerError('');

    try {
        await backend.login(formData.email, formData.password);
        onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
          setServerError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else {
          setServerError(err.message || 'حدث خطأ غير متوقع');
      }
    } finally {
      setLoading(false);
    }
  };

  // SVG Icons
  const emailIcon = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
  const lockIcon = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {settings?.logoUrl ? (
             <img 
                src={resolveImage(settings.logoUrl, 'logo', settings.familyName)} 
                alt="Family Logo" 
                className="w-24 h-24 rounded-full object-cover shadow-lg mb-6 border-4 border-white dark:border-gray-700 mx-auto"
             />
          ) : (
             <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 text-primary-600 dark:text-primary-300 shadow-lg mb-6">
               <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v7m0 0l3 3m-3-3l-3 3" /> 
               </svg>
             </div>
          )}
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
             {settings?.familyName ? `عائلة ${settings.familyName}` : 'Family Roots'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">منصة التواصل وحفظ التراث العائلي</p>
        </div>

        <Card className="shadow-xl">
          <h2 className="text-xl font-bold text-center mb-6 text-gray-800 dark:text-white">تسجيل الدخول</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <Input 
              label="البريد الإلكتروني" 
              type="email" 
              value={formData.email}
              onChange={e => handleChange('email', e.target.value)}
              error={errors.email}
              icon={emailIcon}
            />
            
            <Input 
              label="كلمة المرور"
              type="password" 
              value={formData.password}
              onChange={e => handleChange('password', e.target.value)}
              error={errors.password}
              icon={lockIcon}
            />

            {serverError && <p className="text-red-500 text-sm font-semibold flex items-center gap-1"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> {serverError}</p>}
            
            <Button type="submit" className="w-full py-3" isLoading={loading}>
              دخول
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};