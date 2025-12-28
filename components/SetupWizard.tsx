import React, { useState } from 'react';
import { backend } from '../services/backend';
import { Button, Input, PhoneInput, Card, Validators, ImageUpload } from './UIComponents';

interface SetupWizardProps {
  onComplete: () => void;
}

export const SetupWizard: React.FC<SetupWizardProps> = () => {
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    logoUrl: '' 
  });
  const [errors, setErrors] = useState<{[key: string]: string | null}>({});

  const validateField = (name: string, value: string) => {
    let error = null;
    switch(name) {
      case 'firstName': error = Validators.required(value, 'الاسم الأول'); break;
      case 'middleName': error = Validators.required(value, 'اسم الأب'); break;
      case 'lastName': error = Validators.required(value, 'اسم العائلة'); break;
      case 'email': error = Validators.email(value); break;
      case 'phone': error = Validators.phone(value); break;
      case 'password': error = Validators.password(value); break;
      case 'confirmPassword': 
        error = value !== formData.password ? "كلمات المرور غير متطابقة" : null;
        break;
    }
    return error;
  };

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));

    // Special case: re-validate confirmPassword if password changes
    if (name === 'password') {
       if (formData.confirmPassword) {
           setErrors(prev => ({ 
               ...prev, 
               confirmPassword: formData.confirmPassword !== value ? "كلمات المرور غير متطابقة" : null 
           }));
       }
    }
  };

  const validateAll = () => {
    const newErrors: any = {};
    newErrors.firstName = Validators.required(formData.firstName, 'الاسم الأول');
    newErrors.middleName = Validators.required(formData.middleName, 'اسم الأب');
    newErrors.lastName = Validators.required(formData.lastName, 'اسم العائلة');
    newErrors.email = Validators.email(formData.email);
    newErrors.phone = Validators.phone(formData.phone);
    newErrors.password = Validators.password(formData.password);
    newErrors.confirmPassword = formData.password !== formData.confirmPassword ? "كلمات المرور غير متطابقة" : null;

    setErrors(newErrors);
    return !Object.values(newErrors).some(x => x !== null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    
    if (!validateAll()) return;

    setLoading(true);
    try {
      await backend.registerSuperAdmin({
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
      }, formData.password);
      
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setServerError('البريد الإلكتروني مسجل مسبقاً. الرجاء استخدام بريد آخر.');
      } else if (err.code === 'auth/invalid-email') {
        setServerError('البريد الإلكتروني غير صالح.');
      } else if (err.code === 'auth/weak-password') {
        setServerError('كلمة المرور ضعيفة جداً.');
      } else {
        setServerError('حدث خطأ أثناء التسجيل: ' + (err.message || 'خطأ غير معروف'));
      }
      setLoading(false); 
    }
  };

  // SVG Icons
  const userIcon = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
  const emailIcon = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
  const lockIcon = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
  const phoneIcon = <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
           <div className="w-20 h-20 bg-gradient-to-tr from-yellow-400 to-yellow-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white shadow-lg">
             <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
             </svg>
           </div>
           <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">تأسيس العائلة - المشرف العام</h1>
           <p className="text-gray-500">قم بإنشاء الحساب الأول لبدء شجرة العائلة.</p>
        </div>
        
        <Card className="shadow-lg border-t-4 border-yellow-500">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input 
                label="الاسم الأول" 
                value={formData.firstName} 
                onChange={e => handleChange('firstName', e.target.value)} 
                error={errors.firstName}
                icon={userIcon}
              />
              <Input 
                label="اسم الأب" 
                value={formData.middleName} 
                onChange={e => handleChange('middleName', e.target.value)} 
                error={errors.middleName}
                icon={userIcon}
              />
              <Input 
                label="اسم العائلة (الجد)" 
                value={formData.lastName} 
                onChange={e => handleChange('lastName', e.target.value)} 
                error={errors.lastName}
                icon={userIcon}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <Input 
                 label="البريد الإلكتروني" 
                 type="email" 
                 value={formData.email} 
                 onChange={e => handleChange('email', e.target.value)} 
                 error={errors.email}
                 icon={emailIcon}
               />
               <PhoneInput 
                  label="رقم الهاتف" 
                  value={formData.phone} 
                  onChange={val => handleChange('phone', val)} 
                  error={errors.phone}
                  icon={phoneIcon}
               />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="كلمة المرور" 
                type="password" 
                value={formData.password} 
                onChange={e => handleChange('password', e.target.value)} 
                error={errors.password}
                icon={lockIcon}
              />
              <Input 
                label="تأكيد كلمة المرور" 
                type="password" 
                value={formData.confirmPassword} 
                onChange={e => handleChange('confirmPassword', e.target.value)} 
                error={errors.confirmPassword}
                icon={lockIcon}
              />
            </div>

            {serverError && <div className="p-3 rounded-lg bg-red-100 text-red-700 text-sm font-semibold text-center flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                {serverError}
            </div>}

            <div className="pt-4">
              <Button type="submit" className="w-full py-3 text-lg bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 shadow-md" isLoading={loading}>
                إنشاء الحساب وتفعيل النظام
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};