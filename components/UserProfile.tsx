import React, { useState, useEffect } from 'react';
import { User, EducationLevel, AppState } from '../types';
import { Button, Input, PhoneInput, Card, Modal, Validators, ImageUpload, resolveImage, Select, DatePicker, COUNTRIES } from './UIComponents';
import { backend } from '../services/backend';

interface ProfileProps {
  user: User;
  currentUser: User; // To check permissions
  // We need access to all users to populate the Parent select list. 
  // In a real app this might be a prop or fetched separately. 
  // For now we assume we can get it or pass it. 
  // Since UserProfile is used inside App.tsx which has AppState, let's update App.tsx to pass allUsers or handle it here.
  // Ideally, we pass `allUsers` prop.
}

// Temporary hack: we will fetch all users in useEffect if not passed, 
// OR we change the signature. Since I can't easily change App.tsx signature in this specific file update block without context,
// I will rely on the parent component passing `allUsers` if possible, OR I will modify App.tsx as well.
// Let's modify App.tsx to pass `allUsers` to UserProfile.

// Icons
const userIcon = <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const motherIcon = <svg className="w-5 h-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
const locationIcon = <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const calendarIcon = <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const phoneIcon = <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;
const educationIcon = <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>;
const jobIcon = <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const emailIcon = <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const treeIcon = <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;

const COUNTRY_OPTIONS = COUNTRIES.map(c => ({
  label: `${c.flag} ${c.name}`,
  value: c.name
}));

export const UserProfile: React.FC<ProfileProps & { allUsers?: User[] }> = ({ user, currentUser, allUsers = [] }) => {
  const [editing, setEditing] = useState(false);
  const [data, setData] = useState<User>(user);
  
  // Validation States
  const [errors, setErrors] = useState<{[key: string]: string | null}>({});
  
  // Invite State
  const [isInviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteData, setInviteData] = useState({ firstName: '', lastName: '', email: '', relation: 'CHILD' });
  const [inviteErrors, setInviteErrors] = useState<{email?: string | null, firstName?: string | null, lastName?: string | null}>({});

  const canEdit = currentUser.id === user.id || currentUser.id === user.parentId || currentUser.role === 'SUPER_ADMIN';
  const canAddChild = currentUser.id === user.id; 

  // Generate Potential Parents List (exclude self and descendants logic is complex, just exclude self for now)
  const potentialParents = allUsers
    .filter(u => u.id !== user.id) // Can't be your own parent
    .map(u => ({ label: u.fullName, value: u.id }));
    
  const parentName = allUsers.find(u => u.id === user.parentId)?.fullName || 'غير محدد';

  const validateProfileField = (name: string, value: string) => {
      if (name === 'firstName') return Validators.required(value, 'الاسم الأول');
      if (name === 'lastName') return Validators.required(value, 'اللقب');
      if (name === 'phone') return Validators.phone(value);
      return null;
  };

  const handleProfileChange = (name: string, value: any) => {
      // @ts-ignore
      setData(prev => ({ ...prev, [name]: value }));
      if (typeof value === 'string') {
        const err = validateProfileField(name, value);
        setErrors(prev => ({ ...prev, [name]: err }));
      }
  };

  const handleSave = async () => {
    // Final Validation check
    const newErrors: any = {};
    newErrors.firstName = Validators.required(data.firstName, 'الاسم الأول');
    newErrors.lastName = Validators.required(data.lastName, 'اللقب');
    if (data.phone) newErrors.phone = Validators.phone(data.phone);
    
    setErrors(newErrors);
    if (Object.values(newErrors).some(x => x !== null)) return;

    await backend.updateProfile(user.id, data);
    setEditing(false);
  };

  const handleInviteChange = (name: string, value: string) => {
      // @ts-ignore
      setInviteData(prev => ({ ...prev, [name]: value }));
      let err = null;
      if (name === 'firstName') err = Validators.required(value, 'الاسم الأول');
      if (name === 'lastName') err = Validators.required(value, 'اسم العائلة');
      if (name === 'email') err = Validators.email(value);
      
      // @ts-ignore
      setInviteErrors(prev => ({ ...prev, [name]: err }));
  };

  const handleInvite = async () => {
    const emailErr = Validators.email(inviteData.email);
    const firstErr = Validators.required(inviteData.firstName, 'الاسم الأول');
    const lastErr = Validators.required(inviteData.lastName, 'اسم العائلة');

    setInviteErrors({ email: emailErr, firstName: firstErr, lastName: lastErr });

    if (emailErr || firstErr || lastErr) return;
    
    await backend.inviteMember(user, {
        firstName: inviteData.firstName,
        lastName: inviteData.lastName,
        email: inviteData.email,
        parentId: user.id
    });
    setInviteModalOpen(false);
    setInviteData({ firstName: '', lastName: '', email: '', relation: 'CHILD' });
    setInviteErrors({});
  };

  if (!editing) {
     return (
       <div className="space-y-6">
         {/* Cover & Avatar */}
         <div className="relative h-48 bg-gray-300 dark:bg-gray-700 rounded-xl overflow-hidden">
            <img src={resolveImage(user.coverUrl, 'cover', user.fullName)} className="w-full h-full object-cover" alt="Cover" />
            <div className="absolute -bottom-10 right-6">
               <img src={resolveImage(user.avatarUrl, 'avatar', user.firstName)} className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 object-cover" alt="Avatar" />
            </div>
         </div>
         
         <div className="pt-12 px-6">
            <div className="flex justify-between items-start">
               <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      {user.fullName}
                      {user.isDeceased && <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full">رحمه الله</span>}
                  </h1>
                  <p className="text-gray-500">@{user.username}</p>
                  <div className="flex gap-2 mt-2">
                     <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs">{user.jobTitle || 'غير محدد'}</span>
                     <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">{user.residenceCountry || 'غير محدد'}</span>
                  </div>
               </div>
               <div className="flex space-x-2 space-x-reverse">
                  {canEdit && <Button onClick={() => setEditing(true)} variant="outline">تعديل الملف</Button>}
                  {canAddChild && !user.isDeceased && <Button onClick={() => setInviteModalOpen(true)}>+ إضافة ابن/ابنة</Button>}
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
               <Card>
                  <h3 className="font-bold border-b pb-2 mb-4 text-primary-600">المعلومات الشخصية</h3>
                  <div className="space-y-3 text-sm">
                     <div className="flex items-center gap-2"><span className="w-5">{treeIcon}</span> <span>الأب:</span> <span className="font-semibold text-primary-700">{parentName}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{calendarIcon}</span> <span>تاريخ الميلاد:</span> <span className="font-semibold">{user.dob || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{locationIcon}</span> <span>مكان الميلاد:</span> <span className="font-semibold">{user.birthCountry || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{motherIcon}</span> <span>اسم الأم:</span> <span className="font-semibold">{user.motherName || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{calendarIcon}</span> <span>تاريخ الزواج:</span> <span className="font-semibold">{user.marriageDate || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{phoneIcon}</span> <span>الهاتف:</span> <span className="font-semibold dir-ltr">{user.phone || '-'}</span></div>
                  </div>
               </Card>
               <Card>
                  <h3 className="font-bold border-b pb-2 mb-4 text-purple-600">التعليم والعمل</h3>
                   <div className="space-y-3 text-sm">
                     <div className="flex items-center gap-2"><span className="w-5">{educationIcon}</span> <span>المستوى:</span> <span className="font-semibold">{user.educationLevel || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{educationIcon}</span> <span>التفاصيل:</span> <span className="font-semibold">{user.educationDetail || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{calendarIcon}</span> <span>تاريخ التخرج:</span> <span className="font-semibold">{user.graduationDate || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{jobIcon}</span> <span>الوظيفة:</span> <span className="font-semibold">{user.jobTitle || '-'}</span></div>
                     <div className="flex items-center gap-2"><span className="w-5">{locationIcon}</span> <span>مكان الإقامة الحالي:</span> <span className="font-semibold">{user.residenceCountry || '-'}</span></div>
                  </div>
               </Card>
            </div>
         </div>

         <Modal isOpen={isInviteModalOpen} onClose={() => setInviteModalOpen(false)} title="إضافة فرد جديد للعائلة">
            <div className="space-y-4">
               <p className="text-sm text-gray-500">سيتم إرسال دعوة بالبريد الإلكتروني للفرد لإكمال تسجيله.</p>
               <Input 
                  label="الاسم الأول" 
                  value={inviteData.firstName} 
                  onChange={e => handleInviteChange('firstName', e.target.value)}
                  error={inviteErrors.firstName}
                  icon={userIcon}
                />
               <Input 
                  label="اسم العائلة" 
                  value={inviteData.lastName} 
                  onChange={e => handleInviteChange('lastName', e.target.value)}
                  error={inviteErrors.lastName}
                  icon={userIcon}
               />
               <Input 
                  label="البريد الإلكتروني" 
                  value={inviteData.email} 
                  onChange={e => handleInviteChange('email', e.target.value)}
                  error={inviteErrors.email}
                  icon={emailIcon}
               />
               <Button onClick={handleInvite} className="w-full">إرسال الدعوة</Button>
            </div>
         </Modal>
       </div>
     );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">تعديل الملف الشخصي</h2>
          <div className="flex space-x-2 space-x-reverse">
             <Button variant="outline" onClick={() => setEditing(false)}>إلغاء</Button>
             <Button onClick={handleSave}>حفظ التغييرات</Button>
          </div>
       </div>

       <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             <div>
                <ImageUpload 
                   label="صورة الملف الشخصي" 
                   onUpload={(url) => handleProfileChange('avatarUrl', url)} 
                   currentUrl={resolveImage(data.avatarUrl, 'avatar', data.firstName)}
                />
             </div>
             <div>
                <ImageUpload 
                   label="صورة الغلاف" 
                   onUpload={(url) => handleProfileChange('coverUrl', url)} 
                   currentUrl={resolveImage(data.coverUrl, 'cover', data.fullName)}
                />
             </div>
          </div>

          <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-100 dark:border-gray-700">
             <label className="flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={data.isDeceased}
                  onChange={(e) => handleProfileChange('isDeceased', e.target.checked)}
                />
                <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-black"></div>
                <span className="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">متوفى (رحمه الله)</span>
             </label>
          </div>

          {/* Parent Selection */}
          <div className="mb-6">
             <Select
                label="من هو والدك؟ (اختيار الأب لربط الشجرة)"
                placeholder="ابحث عن اسم والدك..."
                value={data.parentId}
                onChange={val => handleProfileChange('parentId', val)}
                options={potentialParents}
                icon={treeIcon}
             />
             <p className="text-xs text-gray-500 mt-1">تحديد الوالد بشكل صحيح يضمن ظهورك في المكان الصحيح بشجرة العائلة.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
             <Input 
                label="الاسم الأول" 
                value={data.firstName} 
                onChange={e => handleProfileChange('firstName', e.target.value)} 
                error={errors.firstName}
                icon={userIcon}
             />
             <Input 
                label="الاسم الثاني" 
                value={data.middleName} 
                onChange={e => handleProfileChange('middleName', e.target.value)} 
                icon={userIcon}
             />
             <Input 
                label="اللقب" 
                value={data.lastName} 
                onChange={e => handleProfileChange('lastName', e.target.value)} 
                error={errors.lastName}
                icon={userIcon}
             />
          </div>
          <Input 
             label="اسم الأم" 
             value={data.motherName} 
             onChange={e => handleProfileChange('motherName', e.target.value)} 
             icon={motherIcon}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
             <Select 
                 label="دولة الميلاد" 
                 value={data.birthCountry} 
                 onChange={val => handleProfileChange('birthCountry', val)} 
                 options={COUNTRY_OPTIONS}
                 icon={locationIcon}
             />
             <Select 
                 label="دولة الإقامة الحالية" 
                 value={data.residenceCountry} 
                 onChange={val => handleProfileChange('residenceCountry', val)} 
                 options={COUNTRY_OPTIONS}
                 icon={locationIcon}
             />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
             <DatePicker 
                 label="تاريخ الميلاد" 
                 value={data.dob} 
                 onChange={e => handleProfileChange('dob', e.target.value)} 
                 icon={calendarIcon}
             />
             <DatePicker 
                 label="تاريخ الزواج" 
                 value={data.marriageDate} 
                 onChange={e => handleProfileChange('marriageDate', e.target.value)} 
                 icon={calendarIcon}
             />
          </div>
          <div className="mt-4">
             <PhoneInput 
                label="رقم الهاتف" 
                value={data.phone} 
                onChange={val => handleProfileChange('phone', val)}
                error={errors.phone}
                icon={phoneIcon}
             />
          </div>
       </Card>
       
       <Card>
          <h3 className="font-bold mb-4 flex items-center gap-2">{educationIcon} التعليم والوظيفة</h3>
          <div className="mb-4">
             <Select 
                label="المرحلة الدراسية"
                value={data.educationLevel}
                onChange={val => handleProfileChange('educationLevel', val)}
                options={[
                  { label: "ابتدائي", value: EducationLevel.PRIMARY },
                  { label: "متوسط", value: EducationLevel.MIDDLE },
                  { label: "ثانوي", value: EducationLevel.HIGH_SCHOOL },
                  { label: "جامعي", value: EducationLevel.UNIVERSITY },
                  { label: "تخرج", value: EducationLevel.GRADUATED },
                ]}
                icon={educationIcon}
             />
          </div>
          <Input 
              label="تفاصيل (الصف / التخصص / الوظيفة)" 
              value={data.educationDetail || data.jobTitle} 
              onChange={e => {
                  handleProfileChange('educationDetail', e.target.value);
                  handleProfileChange('jobTitle', e.target.value);
              }} 
              icon={jobIcon}
          />
          <DatePicker 
              label="تاريخ التخرج" 
              value={data.graduationDate} 
              onChange={e => handleProfileChange('graduationDate', e.target.value)} 
              icon={calendarIcon}
          />
       </Card>
    </div>
  );
};