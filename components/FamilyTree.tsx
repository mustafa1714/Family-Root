import React, { useState } from 'react';
import { User, AppState, CardDesign, UserRole } from '../types';
import { resolveImage, Modal, Button, Input, Select, Validators } from './UIComponents';
import { UserProfile } from './UserProfile'; 
import { backend } from '../services/backend';

interface FamilyTreeProps {
  data: AppState;
}

// Recursive tree node
const TreeNode: React.FC<{ user: User; allUsers: User[]; design: CardDesign; currentUser: User | null; onAddRelative: (targetUser: User, type: 'CHILD' | 'SPOUSE') => void }> = ({ user, allUsers, design, currentUser, onAddRelative }) => {
  const children = allUsers.filter(u => u.parentId === user.id);
  const spouse = user.spouseId ? allUsers.find(u => u.id === user.spouseId) : null;
  const [editUser, setEditUser] = useState<User | null>(null);

  const isSquare = design === CardDesign.SQUARE;
  const isSuperAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  const CardContent = ({ u, isMain }: { u: User, isMain: boolean }) => (
    <div className="relative group">
      <div 
        onClick={() => isSuperAdmin && isMain && setEditUser(u)} // Click to Edit
        className={`relative flex flex-col items-center p-3 bg-white dark:bg-gray-800 border-2 
          ${isSquare ? 'rounded-lg w-40' : 'rounded-full w-36 h-36 justify-center'} 
          ${u.isDeceased ? 'border-gray-400 grayscale' : 'border-primary-500'}
          shadow-md transition-all hover:scale-105 cursor-pointer z-10 overflow-visible`}
      >
        {u.isDeceased && (
          <div className="absolute top-0 right-0 bg-black text-white text-[10px] px-2 py-0.5 rounded-bl-lg z-20">
            رحمه الله
          </div>
        )}

        <img 
          src={resolveImage(u.avatarUrl, 'avatar', u.firstName)}
          alt={u.firstName}
          className={`${isSquare ? 'w-16 h-16 rounded-md' : 'w-16 h-16 rounded-full'} mb-2 object-cover border-2 border-white dark:border-gray-700 shadow-sm`}
        />
        
        <div className="text-center w-full">
           <span className={`font-bold text-sm block truncate ${u.isDeceased ? 'text-gray-500 line-through decoration-gray-400' : 'text-gray-800 dark:text-white'}`}>
               {u.firstName}
           </span>
           {isSquare && (
             <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 space-y-0.5">
                {u.dob && <div>🎂 {u.dob.split('-')[0]}</div>}
             </div>
           )}
        </div>
      </div>

      {/* Admin Actions Overlay (Only for main node in the recursive step to avoid clutter) */}
      {isSuperAdmin && isMain && (
          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-50">
             <button 
               onClick={(e) => { e.stopPropagation(); onAddRelative(u, 'CHILD'); }}
               className="bg-green-500 text-white p-1 rounded-full hover:bg-green-600 shadow-sm"
               title="إضافة ابن/ابنة"
             >
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
             </button>
             {!spouse && (
               <button 
                 onClick={(e) => { e.stopPropagation(); onAddRelative(u, 'SPOUSE'); }}
                 className="bg-pink-500 text-white p-1 rounded-full hover:bg-pink-600 shadow-sm"
                 title="إضافة زوج/زوجة"
               >
                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
               </button>
             )}
          </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col items-center mx-4">
      <div className="flex items-center mb-12 relative">
        {/* Connector Line if children exist */}
        {children.length > 0 && (
           <div className="absolute top-full left-1/2 w-0.5 h-10 bg-gray-300 dark:bg-gray-600 transform -translate-x-1/2"></div>
        )}
        
        <CardContent u={user} isMain={true} />

        {spouse && (
          <div className="flex items-center">
            <div className="w-8 h-0.5 bg-gray-300 dark:bg-gray-600"></div>
            <CardContent u={spouse} isMain={false} />
          </div>
        )}
      </div>

      {children.length > 0 && (
        <div className="flex relative pt-8">
           <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full border-t-2 border-gray-300 dark:border-gray-600"></div>
           {children.map((child, index) => (
             <div key={child.id} className="relative px-4">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-300 dark:bg-gray-600 -mt-8"></div>
                {index === 0 && children.length > 1 && (
                    <div className="absolute top-[-2px] right-[50%] w-[50%] h-[2px] bg-gray-50 dark:bg-gray-900 z-0"></div> 
                )}
                <TreeNode user={child} allUsers={allUsers} design={design} currentUser={currentUser} onAddRelative={onAddRelative} />
             </div>
           ))}
        </div>
      )}

      {editUser && (
        <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title={`تعديل: ${editUser.fullName}`}>
           <UserProfile user={editUser} currentUser={currentUser!} allUsers={allUsers} />
        </Modal>
      )}
    </div>
  );
};

export const FamilyTree: React.FC<FamilyTreeProps> = ({ data }) => {
  const rootId = data.settings.founderMaleId;
  const rootUser = data.users.find(u => u.id === rootId);
  
  const [modalType, setModalType] = useState<'CHILD' | 'SPOUSE' | null>(null);
  const [targetUser, setTargetUser] = useState<User | null>(null);
  
  // Add Relative Form State
  const [newUser, setNewUser] = useState({ firstName: '', middleName: '', lastName: '', email: '' });
  const [loading, setLoading] = useState(false);

  const handleAddClick = (u: User, type: 'CHILD' | 'SPOUSE') => {
      setTargetUser(u);
      setModalType(type);
      setNewUser({
          firstName: '',
          middleName: type === 'CHILD' ? u.firstName : '', // Auto fill father's name if child
          lastName: u.lastName, // Auto fill family name
          email: ''
      });
  };

  const handleCreate = async () => {
      if (!newUser.firstName || !newUser.middleName || !newUser.lastName || !newUser.email) {
          alert("الرجاء إكمال جميع الحقول");
          return;
      }
      if (!targetUser || !data.currentUser) return;

      setLoading(true);
      try {
          const payload: any = { ...newUser, phone: '' }; // phone optional in quick add
          if (modalType === 'CHILD') {
              payload.parentId = targetUser.id;
          } else {
              payload.spouseId = targetUser.id;
          }
          await backend.addNewFamilyMember(payload, data.currentUser);
          setModalType(null);
      } catch (e: any) {
          alert(e.message);
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="h-full overflow-auto bg-gray-50 dark:bg-gray-900 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#374151_1px,transparent_1px)] [background-size:16px_16px]">
      <div className="min-w-max p-10 flex justify-center pt-20">
        {rootUser ? (
             <TreeNode 
                user={rootUser} 
                allUsers={data.users} 
                design={data.settings.cardDesign} 
                currentUser={data.currentUser} 
                onAddRelative={handleAddClick}
             />
        ) : (
          <div className="text-center text-gray-500 mt-20">جاري تحميل الشجرة...</div>
        )}
      </div>

      <Modal isOpen={!!modalType} onClose={() => setModalType(null)} title={modalType === 'CHILD' ? `إضافة ابن/ابنة لـ ${targetUser?.firstName}` : `إضافة زوج/زوجة لـ ${targetUser?.firstName}`}>
          <div className="space-y-4">
              <div className="bg-yellow-50 p-3 rounded text-xs text-yellow-800 mb-2">
                  سيتم إرسال رابط تفعيل إلى البريد الإلكتروني المدخل لتعيين كلمة المرور.
              </div>
              <Input label="الاسم الأول" value={newUser.firstName} onChange={e => setNewUser({...newUser, firstName: e.target.value})} />
              <Input label="اسم الأب" value={newUser.middleName} onChange={e => setNewUser({...newUser, middleName: e.target.value})} />
              <Input label="العائلة" value={newUser.lastName} onChange={e => setNewUser({...newUser, lastName: e.target.value})} />
              <Input label="البريد الإلكتروني (هام للتفعيل)" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              
              <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setModalType(null)}>إلغاء</Button>
                  <Button onClick={handleCreate} isLoading={loading}>إضافة وحفظ</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};