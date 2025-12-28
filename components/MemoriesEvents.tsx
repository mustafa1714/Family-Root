import React, { useState } from 'react';
import { AppState, EventType, CalendarEvent, Visibility } from '../types';
import { Button, Card, Input, Modal, resolveImage, DatePicker, Select } from './UIComponents';
import { backend } from '../services/backend';

interface FeedProps {
  data: AppState;
  refresh: () => void;
}

// Icons
const titleIcon = <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const calendarIcon = <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const visibilityIcon = <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;

export const MemoriesEvents: React.FC<FeedProps> = ({ data, refresh }) => {
  const [activeTab, setActiveTab] = useState<EventType>(EventType.MEMORY);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ 
    title: '', 
    desc: '', 
    date: '',
    visibility: Visibility.FAMILY 
  });

  const filteredEvents = data.events.filter(e => e.type === activeTab);

  const getUser = (userId: string) => {
      return data.users.find(u => u.id === userId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (data.currentUser) {
      await backend.createMemory({
        type: activeTab,
        title: formData.title,
        description: formData.desc,
        date: formData.date,
        media: [],
        attendees: [],
        createdBy: data.currentUser.id,
        visibility: formData.visibility
      }, data.currentUser);
      setFormData({ title: '', desc: '', date: '', visibility: Visibility.FAMILY });
      setIsModalOpen(false);
      // refresh() handled by subscription
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Tabs */}
      <div className="flex space-x-4 space-x-reverse mb-6 border-b border-gray-200 dark:border-gray-700">
        <button 
          className={`pb-3 px-4 text-lg font-medium transition-colors ${activeTab === EventType.MEMORY ? 'border-b-2 border-primary-600 text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab(EventType.MEMORY)}
        >
          📷 سجل الذكريات
        </button>
        <button 
          className={`pb-3 px-4 text-lg font-medium transition-colors ${activeTab === EventType.EVENT ? 'border-b-2 border-primary-600 text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab(EventType.EVENT)}
        >
          📅 المناسبات القادمة
        </button>
      </div>

      <div className="flex justify-end mb-6">
        <Button onClick={() => setIsModalOpen(true)}>
          {activeTab === EventType.MEMORY ? 'أضف ذكرى جديدة +' : 'أنشئ مناسبة +'}
        </Button>
      </div>

      <div className="space-y-6">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400 text-lg">لا يوجد محتوى لعرضه حالياً.</p>
            <p className="text-sm text-gray-400 mt-2">كن أول من يشارك!</p>
          </div>
        ) : (
          filteredEvents.map(event => {
            const author = getUser(event.createdBy);
            return (
              <Card key={event.id} className="animate-fade-in-up">
                <div className="flex justify-between items-start">
                   <div className="flex items-center mb-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden me-3 border border-gray-200 dark:border-gray-600">
                         <img 
                           src={resolveImage(author?.avatarUrl, 'avatar', author?.firstName)} 
                           alt="Author" 
                           className="w-full h-full object-cover"
                         />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">{event.title}</h3>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="font-semibold text-primary-600">{author?.fullName || 'عضو غير معروف'}</span>
                          <span>•</span>
                          <span>{new Date(event.date).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                          {event.visibility === Visibility.PRIVATE && (
                            <span className="bg-gray-200 dark:bg-gray-600 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300">خاص</span>
                          )}
                        </div>
                      </div>
                   </div>
                   {activeTab === EventType.EVENT && (
                     <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">قادم</span>
                   )}
                </div>
                
                <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                  {event.description}
                </p>

                {/* Placeholder for Media Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                   <div className="h-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 text-sm border border-dashed border-gray-300 dark:border-gray-600">
                     صورة توضيحية
                   </div>
                   <div className="h-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 text-sm border border-dashed border-gray-300 dark:border-gray-600">
                     صورة توضيحية
                   </div>
                </div>

                <div className="flex items-center space-x-4 space-x-reverse pt-4 border-t border-gray-100 dark:border-gray-700">
                   <button className="text-gray-500 hover:text-red-500 flex items-center space-x-1 space-x-reverse text-sm transition-colors">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                     <span>أعجبني</span>
                   </button>
                   <button className="text-gray-500 hover:text-blue-500 flex items-center space-x-1 space-x-reverse text-sm transition-colors">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                     <span>تعليق</span>
                   </button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={activeTab === EventType.MEMORY ? "إضافة ذكرى" : "إضافة مناسبة"}>
         <form onSubmit={handleSubmit}>
            <Input 
                label="العنوان" 
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})} 
                required 
                icon={titleIcon}
            />
            <div className="mb-4">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>
                الوصف
              </label>
              <textarea 
                className="w-full px-4 py-2 rounded-lg border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                rows={4}
                value={formData.desc} 
                onChange={e => setFormData({...formData, desc: e.target.value})}
              ></textarea>
            </div>
            
            <DatePicker 
                label="التاريخ" 
                value={formData.date} 
                onChange={e => setFormData({...formData, date: e.target.value})} 
                required 
                icon={calendarIcon}
            />
            
            <Select 
                label="الخصوصية"
                value={formData.visibility}
                onChange={(val) => setFormData({...formData, visibility: val as Visibility})}
                options={[
                    { label: "👨‍👩‍👧‍👦 مشاركة مع العائلة", value: Visibility.FAMILY },
                    { label: "🔒 خاص بي فقط", value: Visibility.PRIVATE }
                ]}
                icon={visibilityIcon}
            />

            <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
              <Button type="submit">نشر</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
};