import React, { useState } from 'react';
import { backend } from '../services/backend';
import { Button, Input, Card, Validators } from './UIComponents';

export const ForcePasswordChange: React.FC = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate
    const passError = Validators.password(formData.password);
    if (passError) {
        setError(passError);
        return;
    }
    if (formData.password !== formData.confirmPassword) {
        setError('كلمات المرور غير متطابقة');
        return;
    }

    setLoading(true);
    try {
      await backend.changePassword(formData.password);
      // Handled by App.tsx (state updates automatically)
    } catch (err: any) {
      console.error(err);
      setError(err.message || "حدث خطأ أثناء تحديث كلمة المرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md shadow-2xl border-t-4 border-yellow-500">
        <div className="text-center mb-6">
           <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full mx-auto flex items-center justify-center text-3xl mb-4">🔐</div>
           <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">تغيير كلمة المرور إلزامي</h2>
           <p className="text-gray-500 text-sm">
             أنت تستخدم كلمة مرور مؤقتة. لحماية حسابك، يجب عليك تعيين كلمة مرور جديدة خاصة بك الآن.
           </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="كلمة المرور الجديدة"
            type="password"
            value={formData.password}
            onChange={e => handleChange('password', e.target.value)}
          />
          <Input 
            label="تأكيد كلمة المرور الجديدة"
            type="password"
            value={formData.confirmPassword}
            onChange={e => handleChange('confirmPassword', e.target.value)}
          />

          {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm text-center">{error}</div>}
          
          <Button type="submit" className="w-full py-3" isLoading={loading}>
            حفظ وتفعيل الحساب
          </Button>
          
          <div className="mt-4 text-center">
             <button type="button" onClick={() => backend.logout()} className="text-sm text-gray-500 hover:text-red-500 underline">
                تسجيل الخروج
             </button>
          </div>
        </form>
      </Card>
    </div>
  );
};