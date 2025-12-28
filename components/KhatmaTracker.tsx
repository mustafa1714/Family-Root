import React, { useState } from 'react';
import { AppState, Khatma, KhatmaStatus, User } from '../types';
import { Button, Card, Modal, Input } from './UIComponents';
import { backend } from '../services/backend';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface KhatmaProps {
  data: AppState;
  refresh: () => void;
}

export const KhatmaTracker: React.FC<KhatmaProps> = ({ data, refresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newKhatmaTitle, setNewKhatmaTitle] = useState('');

  const handleCreateKhatma = async (e: React.FormEvent) => {
    e.preventDefault();
    if (data.currentUser) {
      await backend.createKhatma({ title: newKhatmaTitle }, data.currentUser);
      setNewKhatmaTitle('');
      setIsModalOpen(false);
      // refresh() is handled by subscription in App.tsx
    }
  };

  // Prepare chart data for first active Khatma
  const activeKhatma = data.khatmas[0];
  const chartData = activeKhatma 
    ? [
        { name: 'مكتمل', value: activeKhatma.participants.filter(p => p.isCompleted).length, color: '#10b981' },
        { name: 'قيد القراءة', value: activeKhatma.participants.filter(p => !p.isCompleted).length, color: '#f59e0b' },
      ] 
    : [];
    
  const bookIcon = <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-gray-800 dark:text-white">ختمات القرآن الكريم</h2>
           <p className="text-gray-500 text-sm">تتبع القراءة الجماعية للعائلة</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="secondary">
          <span className="text-xl me-2">+</span>
          ختمة جديدة
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Khatma Stats */}
        <div className="lg:col-span-2 space-y-6">
          {data.khatmas.length === 0 ? (
            <Card className="text-center py-12">
              <div className="text-6xl mb-4">📖</div>
              <h3 className="text-xl font-medium text-gray-600 dark:text-gray-300">لا توجد ختمات نشطة حالياً</h3>
              <p className="text-gray-400 mb-6">ابدأ ختمة جديدة لتجمع العائلة على الخير.</p>
              <Button onClick={() => setIsModalOpen(true)}>بدء أول ختمة</Button>
            </Card>
          ) : (
            data.khatmas.map(khatma => (
              <Card key={khatma.id} className="relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{khatma.title}</h3>
                    <p className="text-sm text-gray-500">تاريخ البدء: {new Date(khatma.startDate).toLocaleDateString('ar-EG')}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    khatma.status === KhatmaStatus.NEW ? 'bg-blue-100 text-blue-700' :
                    khatma.status === KhatmaStatus.COMPLETED ? 'bg-green-100 text-green-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {khatma.status === KhatmaStatus.NEW ? 'جديدة' : 
                     khatma.status === KhatmaStatus.COMPLETED ? 'مكتملة' : 'جارية'}
                  </span>
                </div>

                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>نسبة الإنجاز</span>
                    <span className="font-bold">
                      {khatma.participants.length > 0 
                        ? Math.round((khatma.participants.filter(p => p.isCompleted).length / khatma.participants.length) * 100) 
                        : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-300 dark:bg-gray-600 rounded-full h-2.5">
                    <div 
                      className="bg-gold-500 h-2.5 rounded-full transition-all duration-1000" 
                      style={{ width: `${khatma.participants.length > 0 ? (khatma.participants.filter(p => p.isCompleted).length / khatma.participants.length) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Simplified Participant List */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                   {/* Mock Participants for Visualization if empty */}
                   {khatma.participants.length === 0 && Array.from({length: 4}).map((_, i) => (
                     <div key={i} className="flex items-center space-x-2 space-x-reverse p-2 border border-gray-100 dark:border-gray-700 rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600"></div>
                        <div className="text-xs">
                          <div className="font-bold text-gray-700 dark:text-gray-300">الجزء {i+1}</div>
                          <div className="text-gray-400">متاح</div>
                        </div>
                     </div>
                   ))}
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
           <Card>
              <h3 className="font-bold mb-4 text-gray-800 dark:text-white">إحصائيات القراءة</h3>
              <div className="h-48 w-full">
                {activeKhatma ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                        cursor={{fill: 'transparent'}}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                    لا توجد بيانات
                  </div>
                )}
              </div>
           </Card>
           
           <Card className="bg-gradient-to-br from-primary-600 to-primary-800 text-white border-none">
              <h3 className="font-bold mb-2">فضل تلاوة القرآن</h3>
              <p className="text-sm opacity-90 leading-relaxed">
                قال رسول الله ﷺ: "اقرؤوا القرآن فإنه يأتي يوم القيامة شفيعاً لأصحابه".
              </p>
           </Card>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="إنشاء ختمة جديدة">
        <form onSubmit={handleCreateKhatma}>
          <Input 
            label="عنوان الختمة" 
            placeholder="مثال: ختمة شهر رمضان" 
            value={newKhatmaTitle}
            onChange={(e) => setNewKhatmaTitle(e.target.value)}
            required
            icon={bookIcon}
          />
          <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
             <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
             <Button type="submit">إنشاء</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};