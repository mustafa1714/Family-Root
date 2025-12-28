import React, { useState } from 'react';
import { backend } from '../services/backend';
import { Button, Input, Card, ImageUpload, Validators } from './UIComponents';
import { CardDesign, User } from '../types';

interface ChildNode {
  firstName: string;
  gender: 'MALE' | 'FEMALE';
}

export const FamilySettingsWizard: React.FC = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [settings, setSettings] = useState({
    familyName: '',
    logoUrl: '',
    logoSize: 'medium' as 'small' | 'medium' | 'large',
    cardDesign: CardDesign.SQUARE
  });

  const [founderMale, setFounderMale] = useState({ firstName: '', lastName: '', avatarUrl: '' });
  const [founderFemale, setFounderFemale] = useState({ firstName: '', lastName: '', avatarUrl: '' });

  // First Generation Arrays (Direct Children of Founders)
  const [childrenList, setChildrenList] = useState<ChildNode[]>([]);

  // Temporary child input state
  const [tempChildName, setTempChildName] = useState('');

  const [errors, setErrors] = useState<{[key: string]: string | null}>({});

  const validateStep1 = () => {
    const err = Validators.required(settings.familyName, 'اسم العائلة');
    setErrors({ familyName: err });
    return !err;
  };

  const validateStep2 = () => {
    const newErrors: any = {};
    newErrors.maleFirst = Validators.required(founderMale.firstName, 'الاسم الأول للجد');
    newErrors.maleLast = Validators.required(founderMale.lastName, 'اسم عائلة الجد');
    newErrors.femaleFirst = Validators.required(founderFemale.firstName, 'الاسم الأول للجدة');
    newErrors.femaleLast = Validators.required(founderFemale.lastName, 'اسم عائلة الجدة');
    setErrors(newErrors);
    return !Object.values(newErrors).some(x => x !== null);
  };

  const handleNextStep1 = () => {
      if (validateStep1()) setStep(2);
  };

  const handleNextStep2 = () => {
      if (validateStep2()) setStep(3);
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await backend.saveGlobalSettings(
        { ...settings, isInitialized: true },
        founderMale,
        founderFemale,
        childrenList
      );
    } catch (e: any) {
      alert(e.message);
      setLoading(false);
    }
  };

  const addChild = (gender: 'MALE' | 'FEMALE') => {
    if (!tempChildName.trim()) return;
    const newChild: ChildNode = { firstName: tempChildName, gender };
    setChildrenList([...childrenList, newChild]);
    setTempChildName('');
  };

  const removeChild = (index: number) => {
    setChildrenList(childrenList.filter((_, i) => i !== index));
  };

  // Icons
  const familyIcon = <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
  const userIcon = <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-6">
      <Card className="w-full max-w-4xl">
        <div className="mb-8 border-b pb-4 border-gray-100 dark:border-gray-700">
           <h2 className="text-2xl font-bold text-gray-900 dark:text-white">إعدادات العائلة العامة</h2>
           <div className="flex space-x-2 space-x-reverse mt-2">
             <span className={`h-2 w-10 rounded-full ${step >= 1 ? 'bg-primary-600' : 'bg-gray-200'}`}></span>
             <span className={`h-2 w-10 rounded-full ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></span>
             <span className={`h-2 w-10 rounded-full ${step >= 3 ? 'bg-primary-600' : 'bg-gray-200'}`}></span>
           </div>
        </div>

        {step === 1 && (
          <div className="space-y-4 animate-fade-in-up">
            <h3 className="text-lg font-bold">معلومات العائلة وشعارها</h3>
            <Input 
                label="اسم العائلة (اللقب)" 
                value={settings.familyName} 
                onChange={e => {
                    setSettings({...settings, familyName: e.target.value});
                    setErrors({...errors, familyName: Validators.required(e.target.value, 'اسم العائلة')});
                }}
                error={errors.familyName}
                icon={familyIcon}
            />
            
            <ImageUpload 
               label="شعار العائلة (صورة)" 
               currentUrl={settings.logoUrl}
               onUpload={(url) => setSettings({...settings, logoUrl: url})}
            />

            <div className="mb-4">
               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">حجم الشعار</label>
               <div className="flex gap-4">
                  {(['small', 'medium', 'large'] as const).map(s => (
                     <button
                       key={s}
                       onClick={() => setSettings({...settings, logoSize: s})}
                       className={`px-4 py-2 rounded-lg border ${settings.logoSize === s ? 'bg-primary-100 border-primary-500 text-primary-700' : 'border-gray-300'}`}
                     >
                       {s === 'small' ? 'صغير' : s === 'medium' ? 'متوسط' : 'كبير'}
                     </button>
                  ))}
               </div>
            </div>
            
            <div className="flex justify-end pt-4">
               <Button onClick={handleNextStep1}>التالي</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-in-up">
            <h3 className="text-lg font-bold">الأصل والفروع (الهيكل الأساسي)</h3>
            
            {/* Founders */}
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800 mb-6">
                <h4 className="font-bold text-yellow-800 dark:text-yellow-300 mb-4 border-b border-yellow-200 dark:border-yellow-800 pb-2">الأصل (الجد والجدة)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <ImageUpload 
                            label="صورة الجد المؤسس"
                            onUpload={(url) => setFounderMale({ ...founderMale, avatarUrl: url })}
                            currentUrl={founderMale.avatarUrl}
                        />
                        <div className="flex gap-2">
                            <Input 
                                label="الاسم الأول" 
                                value={founderMale.firstName} 
                                onChange={e => setFounderMale({...founderMale, firstName: e.target.value})}
                                error={errors.maleFirst}
                                className="mb-0"
                            />
                            <Input 
                                label="اللقب" 
                                value={founderMale.lastName} 
                                onChange={e => setFounderMale({...founderMale, lastName: e.target.value})}
                                error={errors.maleLast}
                                className="mb-0"
                            />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <ImageUpload 
                            label="صورة الجدة الكبرى"
                            onUpload={(url) => setFounderFemale({ ...founderFemale, avatarUrl: url })}
                            currentUrl={founderFemale.avatarUrl}
                        />
                        <div className="flex gap-2">
                            <Input 
                                label="الاسم الأول" 
                                value={founderFemale.firstName} 
                                onChange={e => setFounderFemale({...founderFemale, firstName: e.target.value})}
                                error={errors.femaleFirst}
                                className="mb-0"
                            />
                            <Input 
                                label="اللقب" 
                                value={founderFemale.lastName} 
                                onChange={e => setFounderFemale({...founderFemale, lastName: e.target.value})}
                                error={errors.femaleLast}
                                className="mb-0"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* First Generation (Children) */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-2">الفروع الرئيسية (أبناء وبنات الجد المؤسس)</h4>
                <p className="text-sm text-gray-500 mb-4">أضف هنا أسماء الأعمام والعمات (الجيل الأول). هؤلاء سيشكلون رؤوس فروع العائلة، وسيختار الأعضاء الجدد واحداً منهم كوالد/والدة.</p>
                
                <div className="flex gap-2 mb-4">
                    <input 
                        type="text" 
                        placeholder="اكتب الاسم الأول للابن/الابنة..." 
                        className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={tempChildName}
                        onChange={e => setTempChildName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') addChild('MALE');
                        }}
                    />
                    <Button onClick={() => addChild('MALE')} className="bg-blue-600 hover:bg-blue-700">إضافة ابن 👨</Button>
                    <Button onClick={() => addChild('FEMALE')} className="bg-pink-600 hover:bg-pink-700">إضافة ابنة 👩</Button>
                </div>

                {childrenList.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {childrenList.map((child, idx) => (
                        <div key={idx} className={`px-3 py-2 rounded-lg border flex items-center gap-2 ${child.gender === 'MALE' ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-pink-100 text-pink-800 border-pink-200'}`}>
                            <span>{child.gender === 'MALE' ? '👨' : '👩'}</span>
                            <span className="font-bold">{child.firstName}</span>
                            <button onClick={() => removeChild(idx)} className="text-red-500 hover:bg-red-100 rounded-full w-5 h-5 flex items-center justify-center font-bold">×</button>
                        </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-6 text-gray-400 border-2 border-dashed border-gray-300 rounded-lg">
                        لم تتم إضافة أي أبناء بعد
                    </div>
                )}
            </div>

            <div className="flex justify-between pt-4">
               <Button variant="outline" onClick={() => setStep(1)}>السابق</Button>
               <Button onClick={handleNextStep2} disabled={childrenList.length === 0}>التالي</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-fade-in-up">
            <h3 className="text-lg font-bold">تصميم الموقع</h3>
            <div className="grid grid-cols-2 gap-4">
                <div 
                  className={`border-2 rounded-xl p-6 cursor-pointer flex flex-col items-center transition-all ${settings.cardDesign === CardDesign.SQUARE ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}
                  onClick={() => setSettings({...settings, cardDesign: CardDesign.SQUARE})}
                >
                  <div className="w-16 h-16 bg-gray-300 mb-2 rounded-md"></div>
                  <span className="font-bold">التصميم الكلاسيكي (مربع)</span>
                </div>
                <div 
                  className={`border-2 rounded-xl p-6 cursor-pointer flex flex-col items-center transition-all ${settings.cardDesign === CardDesign.HEART ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}
                  onClick={() => setSettings({...settings, cardDesign: CardDesign.HEART})}
                >
                  <div className="w-16 h-16 bg-gray-300 mb-2 rounded-full shadow-sm"></div>
                  <span className="font-bold">التصميم العصري (دائري)</span>
                </div>
            </div>
            <div className="flex justify-between pt-4">
               <Button variant="outline" onClick={() => setStep(2)}>السابق</Button>
               <Button onClick={handleFinish} isLoading={loading}>حفظ وإطلاق النظام</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};