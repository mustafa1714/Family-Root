import React, { useEffect, useState } from 'react';
import { AppState, User, UserRole, AuditLog } from '../types';
import { backend } from '../services/backend';
import { emailService } from '../services/emailService';
import { Button, Card, Input, Modal, Select, PhoneInput, Validators } from './UIComponents';

interface AdminPanelProps {
  data: AppState;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'members' | 'logs'>('members');
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Member Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  
  // Success Feedback State
  const [lastAddedUser, setLastAddedUser] = useState<{name: string, email: string, link: string, pass: string} | null>(null);
  const [emailStatus, setEmailStatus] = useState<'sending' | 'sent' | 'error' | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    parentId: '',
    spouseId: '',
    role: UserRole.MEMBER as UserRole
  });
  const [formErrors, setFormErrors] = useState<{[key:string]: string | null}>({});

  const allUserOptions = data.users.map(u => ({ label: u.fullName, value: u.id }));

  useEffect(() => {
    if (activeTab === 'logs') fetchLogs();
  }, [activeTab]);

  const fetchLogs = async () => {
    try {
      const fetchedLogs = await backend.getAuditLogs();
      setLogs(fetchedLogs);
    } catch (e) { console.error(e); }
  };

  // --- CRUD Operations ---

  const handleOpenAdd = () => {
      setEditMode(false);
      setFormData({ firstName: '', middleName: '', lastName: '', email: '', phone: '', parentId: '', spouseId: '', role: UserRole.MEMBER });
      setFormErrors({});
      setIsModalOpen(true);
      setEmailStatus(null);
  };

  const handleOpenEdit = (user: User) => {
      setEditMode(true);
      setSelectedUserId(user.id);
      setFormData({
          firstName: user.firstName,
          middleName: user.middleName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          parentId: user.parentId || '',
          spouseId: user.spouseId || '',
          role: user.role
      });
      setFormErrors({});
      setIsModalOpen(true);
  };

  // Realtime Validation Handler
  const handleFieldChange = (name: string, value: any) => {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      let error = null;
      switch(name) {
          case 'firstName': error = Validators.required(value, 'الاسم الأول'); break;
          case 'middleName': error = Validators.required(value, 'اسم الأب'); break;
          case 'lastName': error = Validators.required(value, 'اسم العائلة'); break;
          case 'email': error = Validators.email(value); break;
          case 'phone': error = Validators.phone(value); break;
      }

      setFormErrors(prev => ({ ...prev, [name]: error }));
  };

  const validateForm = () => {
      const err: any = {};
      err.firstName = Validators.required(formData.firstName, 'الاسم الأول');
      err.middleName = Validators.required(formData.middleName, 'اسم الأب');
      err.lastName = Validators.required(formData.lastName, 'اسم العائلة');
      
      const emailErr = Validators.email(formData.email);
      if(emailErr) {
          err.email = emailErr;
      } else {
          // Check uniqueness only if valid format
          const emailExists = data.users.some(u => u.email.toLowerCase() === formData.email.toLowerCase() && u.id !== selectedUserId);
          if(emailExists) err.email = "البريد الإلكتروني مستخدم بالفعل";
      }

      // Filter out nulls
      Object.keys(err).forEach(key => {
          if (err[key] === null) delete err[key];
      });

      setFormErrors(err);
      return Object.keys(err).length === 0;
  };

  const handleSubmit = async () => {
      if(!validateForm()) return;
      if(!data.currentUser) return;

      setLoading(true);
      setEmailStatus('sending'); // Start UI feedback
      
      try {
          if (editMode && selectedUserId) {
              await backend.updateFamilyMember(selectedUserId, formData, data.currentUser);
              setIsModalOpen(false);
          } else {
              // 1. Create User
              const tempPass = await backend.addNewFamilyMember(formData, data.currentUser);
              const link = window.location.origin;
              const name = `${formData.firstName} ${formData.lastName}`;
              
              // 2. Send Email Automatically
              try {
                  await emailService.sendWelcomeEmail(name, formData.email, link, tempPass);
                  setEmailStatus('sent');
                  setLastAddedUser({ name, email: formData.email, link, pass: tempPass });
                  setIsModalOpen(false);
              } catch (emailErr) {
                  console.error(emailErr);
                  setEmailStatus('error');
                  alert("تم إنشاء الحساب ولكن فشل إرسال البريد الإلكتروني. يرجى المحاولة يدوياً أو التحقق من الإعدادات.");
                  setLastAddedUser({ name, email: formData.email, link, pass: tempPass });
                  setIsModalOpen(false); // Close modal but show error state in dashboard
              }
          }
      } catch (e: any) {
          alert(e.message);
      } finally {
          setLoading(false);
      }
  };

  const handleDelete = async (userId: string) => {
      if(!confirm("هل أنت متأكد من حذف هذا العضو؟ سيتم فقدان بياناته نهائياً.")) return;
      if(!data.currentUser) return;
      await backend.deleteUser(userId, data.currentUser);
  };

  const retryEmail = async () => {
      if (lastAddedUser) {
          setLoading(true);
          try {
             await emailService.sendWelcomeEmail(lastAddedUser.name, lastAddedUser.email, lastAddedUser.link, lastAddedUser.pass);
             setEmailStatus('sent');
             alert("تم إعادة إرسال البريد بنجاح!");
          } catch (e) {
             alert("فشل الإرسال مجدداً.");
          } finally {
             setLoading(false);
          }
      }
  };

  // --- Render ---

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">إدارة العائلة</h2>
          <p className="text-gray-500 text-sm">إضافة وتعديل بيانات أفراد العائلة وشجرة النسب</p>
        </div>
        <Button onClick={handleOpenAdd}>+ إضافة فرد جديد</Button>
      </div>

      {lastAddedUser && (
        <div className={`border px-4 py-3 rounded relative animate-fade-in-up flex justify-between items-center ${
            emailStatus === 'sent' ? 'bg-green-100 border-green-200 text-green-800' : 'bg-yellow-100 border-yellow-200 text-yellow-800'
        }`}>
            <span>
                {emailStatus === 'sent' ? (
                    <>تمت إضافة <b>{lastAddedUser.name}</b> وإرسال بيانات الدخول لبريده الإلكتروني بنجاح ✅</>
                ) : (
                    <>تمت إضافة <b>{lastAddedUser.name}</b> لكن تعذر إرسال البريد التلقائي.</>
                )}
            </span>
            <div className="flex gap-2">
                {emailStatus !== 'sent' && (
                    <button onClick={retryEmail} disabled={loading} className="text-xs bg-white border border-yellow-300 px-3 py-1 rounded hover:bg-yellow-50">
                        {loading ? 'جاري الإرسال...' : 'محاولة الإرسال مجدداً'}
                    </button>
                )}
                <button onClick={() => setLastAddedUser(null)} className="text-sm font-bold opacity-50 hover:opacity-100">×</button>
            </div>
        </div>
      )}

      <div className="flex space-x-4 space-x-reverse border-b border-gray-200 dark:border-gray-700">
        <button onClick={() => setActiveTab('members')} className={`pb-3 px-4 font-medium ${activeTab === 'members' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'}`}>أفراد العائلة</button>
        <button onClick={() => setActiveTab('logs')} className={`pb-3 px-4 font-medium ${activeTab === 'logs' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'}`}>سجل العمليات</button>
      </div>

      {activeTab === 'members' && (
          <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                      <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">الاسم الكامل</th>
                      <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">البريد (الحساب)</th>
                      <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">الصلة</th>
                      <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">الحالة</th>
                      <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {data.users.map(user => {
                        const parent = data.users.find(u => u.id === user.parentId);
                        return (
                            <tr key={user.id}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center">
                                        <img className="h-8 w-8 rounded-full ml-3" src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.firstName}`} alt="" />
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">{user.fullName}</div>
                                            <div className="text-xs text-gray-500 dir-ltr">{user.phone}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {parent ? `ابن/ة ${parent.firstName}` : user.id === data.settings.founderMaleId ? 'المؤسس' : '-'}
                                </td>
                                <td className="px-6 py-4">
                                    {user.isActivated ? 
                                        <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">نشط</span> : 
                                        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">مضاف جديد</span>
                                    }
                                </td>
                                <td className="px-6 py-4 text-sm font-medium">
                                    <button onClick={() => handleOpenEdit(user)} className="text-blue-600 hover:text-blue-900 ml-3">تعديل</button>
                                    <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-900" disabled={user.role === UserRole.SUPER_ADMIN}>حذف</button>
                                </td>
                            </tr>
                        );
                    })}
                  </tbody>
                </table>
              </div>
          </Card>
      )}

      {/* Logs Table */}
      {activeTab === 'logs' && (
          <Card>
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {logs.map(log => (
                      <li key={log.id} className="py-3 px-4">
                          <span className="font-bold">{log.action}</span> - {log.details} <span className="text-gray-400 text-sm">({new Date(log.timestamp).toLocaleDateString()})</span>
                      </li>
                  ))}
              </ul>
          </Card>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editMode ? "تعديل بيانات العضو" : "إضافة فرد جديد للعائلة"}>
          <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                  <Input label="الاسم الأول" value={formData.firstName} onChange={e => handleFieldChange('firstName', e.target.value)} error={formErrors.firstName} />
                  <Input label="اسم الأب" value={formData.middleName} onChange={e => handleFieldChange('middleName', e.target.value)} error={formErrors.middleName} />
                  <Input label="العائلة" value={formData.lastName} onChange={e => handleFieldChange('lastName', e.target.value)} error={formErrors.lastName} />
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800">
                  <p className="text-xs text-blue-800 dark:text-blue-300 mb-2 font-bold">معلومات الحساب</p>
                  <Input label="البريد الإلكتروني" type="email" value={formData.email} onChange={e => handleFieldChange('email', e.target.value)} error={formErrors.email} />
                  <PhoneInput label="رقم الهاتف" value={formData.phone} onChange={val => handleFieldChange('phone', val)} error={formErrors.phone} />
                  
                  <div className="mt-2 text-[10px] text-gray-500 flex items-start gap-1">
                      <span>ℹ️</span>
                      <span>سيقوم النظام تلقائياً بإرسال (رابط الدخول + كلمة المرور المؤقتة) إلى هذا البريد الإلكتروني فور الضغط على زر الإنشاء.</span>
                  </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg border border-gray-100 dark:border-gray-600">
                   <p className="text-xs text-gray-600 dark:text-gray-300 mb-2 font-bold">صلة القرابة</p>
                   <Select 
                      label="الأب" 
                      value={formData.parentId} 
                      onChange={val => handleFieldChange('parentId', val)} 
                      options={[{label: 'لا يوجد / غير محدد', value: ''}, ...allUserOptions.filter(o => o.value !== selectedUserId)]}
                   />
                   <Select 
                      label="الزوج/الزوجة" 
                      value={formData.spouseId} 
                      onChange={val => handleFieldChange('spouseId', val)} 
                      options={[{label: 'لا يوجد / غير محدد', value: ''}, ...allUserOptions.filter(o => o.value !== selectedUserId)]}
                   />
              </div>
              
              <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                  <Button onClick={handleSubmit} isLoading={loading}>
                      {editMode ? 'حفظ التغييرات' : 'إنشاء وإرسال الدعوة ✉️'}
                  </Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};