import React, { useState, useEffect, useRef } from 'react';
import { backend } from '../services/backend';

// --- Constants ---
export const COUNTRIES = [
  { name: "المملكة العربية السعودية", dial_code: "+966", code: "SA", flag: "🇸🇦" },
  { name: "مصر", dial_code: "+20", code: "EG", flag: "🇪🇬" },
  { name: "الإمارات العربية المتحدة", dial_code: "+971", code: "AE", flag: "🇦🇪" },
  { name: "الكويت", dial_code: "+965", code: "KW", flag: "🇰🇼" },
  { name: "قطر", dial_code: "+974", code: "QA", flag: "🇶🇦" },
  { name: "البحرين", dial_code: "+973", code: "BH", flag: "🇧🇭" },
  { name: "سلطنة عمان", dial_code: "+968", code: "OM", flag: "🇴🇲" },
  { name: "الأردن", dial_code: "+962", code: "JO", flag: "🇯🇴" },
  { name: "فلسطين", dial_code: "+970", code: "PS", flag: "🇵🇸" },
  { name: "الجزائر", dial_code: "+213", code: "DZ", flag: "🇩🇿" },
  { name: "المغرب", dial_code: "+212", code: "MA", flag: "🇲🇦" },
  { name: "تونس", dial_code: "+216", code: "TN", flag: "🇹🇳" },
  { name: "ليبيا", dial_code: "+218", code: "LY", flag: "🇱🇾" },
  { name: "العراق", dial_code: "+964", code: "IQ", flag: "🇮🇶" },
  { name: "اليمن", dial_code: "+967", code: "YE", flag: "🇾🇪" },
  { name: "سوريا", dial_code: "+963", code: "SY", flag: "🇸🇾" },
  { name: "لبنان", dial_code: "+961", code: "LB", flag: "🇱🇧" },
  { name: "السودان", dial_code: "+249", code: "SD", flag: "🇸🇩" },
  { name: "تركيا", dial_code: "+90", code: "TR", flag: "🇹🇷" },
  { name: "المملكة المتحدة", dial_code: "+44", code: "GB", flag: "🇬🇧" },
  { name: "الولايات المتحدة", dial_code: "+1", code: "US", flag: "🇺🇸" },
  { name: "ألمانيا", dial_code: "+49", code: "DE", flag: "🇩🇪" },
  { name: "فرنسا", dial_code: "+33", code: "FR", flag: "🇫🇷" },
  { name: "كندا", dial_code: "+1", code: "CA", flag: "🇨🇦" },
  { name: "أستراليا", dial_code: "+61", code: "AU", flag: "🇦🇺" },
  { name: "الهند", dial_code: "+91", code: "IN", flag: "🇮🇳" },
  { name: "ماليزيا", dial_code: "+60", code: "MY", flag: "🇲🇾" },
  { name: "إندونيسيا", dial_code: "+62", code: "ID", flag: "🇮🇩" },
].sort((a, b) => a.name.localeCompare(b.name, 'ar'));

// --- Placeholder Utility ---
export const resolveImage = (url: string | undefined, type: 'avatar' | 'cover' | 'logo' = 'avatar', nameSeed: string = 'User') => {
  if (url && url.length > 20) { 
     if (!url.startsWith('ENC::')) return url;
  }
  if (type === 'avatar') {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(nameSeed)}&background=random&color=fff&size=200&font-size=0.33`;
  }
  if (type === 'logo') {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(nameSeed)}&background=3867d6&color=fff&size=200&uppercase=true&length=1`;
  }
  return `https://placehold.co/800x200/3867d6/FFFFFF?text=${encodeURIComponent(nameSeed)}`;
};

// --- Validators ---
export const Validators = {
  email: (email: string) => {
    if (!email) return "البريد الإلكتروني مطلوب";
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email) ? null : "البريد الإلكتروني غير صحيح";
  },
  password: (password: string) => {
    if (!password) return "كلمة المرور مطلوبة";
    if (password.length < 8) return "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
    if (!/[A-Z]/.test(password)) return "يجب أن تحتوي على حرف كبير (A-Z)";
    if (!/[a-z]/.test(password)) return "يجب أن تحتوي على حرف صغير (a-z)";
    if (!/[0-9]/.test(password)) return "يجب أن تحتوي على رقم (0-9)";
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return "يجب أن تحتوي على رمز خاص (!@#$%^&*)";
    return null;
  },
  phone: (phone: string) => {
     if (!phone) return "رقم الهاتف مطلوب";
     if (!/^\+\d{9,15}$/.test(phone.replace(/\s/g, ''))) return "رقم الهاتف غير صحيح (تأكد من اختيار الدولة)";
     return null;
  },
  required: (val: string, fieldName: string) => {
      return val && val.trim().length > 0 ? null : `${fieldName} مطلوب`;
  }
};

// --- Utilities ---
const resizeImage = (file: File, maxWidth: number = 512): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const elem = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxWidth) {
            if (width > height) {
                height = height * (maxWidth / width);
                width = maxWidth;
            } else {
                width = width * (maxWidth / height);
                height = maxWidth;
            }
        }
        
        elem.width = width;
        elem.height = height;
        const ctx = elem.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        ctx?.canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Canvas to Blob conversion failed"));
        }, 'image/jpeg', 0.7);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, variant = 'primary', isLoading, className, ...props 
}) => {
  const baseStyle = "px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95";
  
  const variants = {
    primary: "bg-primary-600 hover:bg-primary-700 text-white shadow-lg shadow-primary-500/30",
    secondary: "bg-gold-500 hover:bg-gold-600 text-white shadow-lg shadow-gold-500/30",
    outline: "border-2 border-primary-600 text-primary-600 hover:bg-primary-50 dark:border-primary-400 dark:text-primary-400 dark:hover:bg-primary-900/20",
    danger: "bg-red-500 hover:bg-red-600 text-white",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className || ''}`} disabled={isLoading} {...props}>
      {isLoading ? (
        <svg className="animate-spin -ms-1 me-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
};

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, className, type, ...props }) => {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="mb-4">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {icon && <span className="text-primary-500">{icon}</span>}
        {label}
      </label>
      <div className="relative">
        <input 
          type={isPassword && showPass ? 'text' : type}
          className={`w-full px-4 py-2 rounded-lg border bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 outline-none transition-colors
            ${error ? 'border-red-500 text-red-900 dark:text-red-100' : 'border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white'}
            ${className || ''}`}
          {...props}
        />
        {isPassword && (
          <button 
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none"
            title={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          >
            {showPass ? (
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
            ) : (
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            )}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500 font-semibold">{error}</p>}
    </div>
  );
};

// --- Modern DatePicker ---
export const DatePicker: React.FC<InputProps> = ({ label, error, icon, className, ...props }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenPicker = () => {
    try {
      if (inputRef.current) {
        inputRef.current.showPicker();
      }
    } catch (e) {
      inputRef.current?.focus();
    }
  };

  return (
    <div className="mb-4">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {icon || <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        {label}
      </label>
      <div className="relative">
        <input 
          ref={inputRef}
          type="date"
          className={`w-full px-4 py-2 pl-10 rounded-lg border bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 outline-none transition-colors
            text-gray-900 dark:text-white cursor-pointer z-0
            ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}
            ${className || ''}`}
          style={{ colorScheme: 'light dark' }}
          onClick={handleOpenPicker}
          {...props}
        />
        {/* Transparent Overlay to ensure clicks trigger the picker (especially for non-text areas) */}
        <div 
          className="absolute inset-0 z-10 cursor-pointer" 
          onClick={(e) => {
            e.stopPropagation();
            handleOpenPicker();
          }}
        ></div>

        {/* Custom Icon (Physical Left in RTL) */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
           <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
           </svg>
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-red-500 font-semibold">{error}</p>}
    </div>
  );
};

// --- Modern Select with Search ---
interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  options: SelectOption[];
  error?: string | null;
  icon?: React.ReactNode;
  placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({ label, value, onChange, options, error, icon, placeholder = "اختر..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
        searchInputRef.current.focus();
    }
    if (!isOpen) {
        setSearchTerm('');
    }
  }, [isOpen]);

  const selectedOption = options.find(o => o.value === value);

  const filteredOptions = options.filter(option => 
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mb-4 relative" ref={containerRef}>
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {icon && <span className="text-primary-500">{icon}</span>}
        {label}
      </label>
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-4 py-2 rounded-lg border bg-white dark:bg-gray-800 cursor-pointer flex justify-between items-center transition-colors
          ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'}`}
      >
        <span className={selectedOption ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg shadow-xl overflow-hidden animate-fade-in-up">
          {/* Search Input */}
          <div className="p-2 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
             <input
                ref={searchInputRef}
                type="text"
                className="w-full px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="بحث..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onClick={e => e.stopPropagation()}
             />
          </div>

          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                    <div
                    key={option.value}
                    onClick={() => {
                        onChange(option.value);
                        setIsOpen(false);
                    }}
                    className={`px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 text-sm ${value === option.value ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                    {option.label}
                    </div>
                ))
            ) : (
                <div className="px-4 py-3 text-sm text-gray-400 text-center">لا توجد نتائج</div>
            )}
          </div>
        </div>
      )}
      
      {error && <p className="mt-1 text-xs text-red-500 font-semibold">{error}</p>}
    </div>
  );
};

// --- Image Upload Input ---
interface ImageUploadProps {
  label: string;
  onUpload: (encryptedUrl: string) => void;
  currentUrl?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ label, onUpload, currentUrl }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl);

  useEffect(() => {
    if (currentUrl && !currentUrl.startsWith('ENC::')) {
        setPreview(currentUrl);
    }
  }, [currentUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    try {
      const resizedBlob = await resizeImage(file, 400); 
      const encryptedString = await backend.uploadImage(resizedBlob, 'filesystem_simulated');
      onUpload(encryptedString);
    } catch (err) {
      console.error("Upload failed", err);
      alert("فشل معالجة الصورة");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <div className="flex items-center space-x-4 space-x-reverse">
        <div className="w-20 h-20 rounded-lg bg-gray-100 dark:bg-gray-700 border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center overflow-hidden relative">
          {preview && !preview.startsWith('ENC::') ? (
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-400 text-xs text-center">لا توجد صورة</span>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
               <svg className="animate-spin h-6 w-6 mb-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <span className="text-[10px]">تشفير...</span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <input 
            type="file" 
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:me-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/20 dark:file:text-primary-400"
          />
          <p className="mt-1 text-xs text-gray-500">
             سيتم تشفير الصورة وتخزينها في قاعدة البيانات.
          </p>
        </div>
      </div>
    </div>
  );
};

// --- Phone Input ---
interface PhoneInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  icon?: React.ReactNode;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({ label, value, onChange, error, icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const defaultCountry = COUNTRIES.find(c => c.code === 'SA') || COUNTRIES[0];
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const match = COUNTRIES.filter(c => value.startsWith(c.dial_code))
                             .sort((a, b) => b.dial_code.length - a.dial_code.length)[0];
      if (match) {
        setSelectedCountry(match);
      }
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.dial_code.includes(searchTerm) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCountrySelect = (country: typeof COUNTRIES[0]) => {
    setSelectedCountry(country);
    setIsOpen(false);
    setSearchTerm('');
    
    let localNumber = value;
    if (localNumber.startsWith(selectedCountry.dial_code)) {
      localNumber = localNumber.slice(selectedCountry.dial_code.length);
    } 
    onChange(`${country.dial_code}${localNumber}`);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, ''); 
    onChange(`${selectedCountry.dial_code}${val}`);
  };

  const displayValue = value.startsWith(selectedCountry.dial_code) 
    ? value.slice(selectedCountry.dial_code.length) 
    : value;

  return (
    <div className="mb-4 relative" ref={dropdownRef}>
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {icon && <span className="text-primary-500">{icon}</span>}
        {label}
      </label>
      <div className="flex relative" dir="ltr"> 
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex-shrink-0 z-10 inline-flex items-center py-2.5 px-4 text-sm font-medium text-center text-gray-900 bg-gray-100 border border-gray-300 rounded-l-lg hover:bg-gray-200 focus:ring-4 focus:outline-none focus:ring-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700 dark:text-white dark:border-gray-600"
        >
          <span className="me-2 text-lg">{selectedCountry.flag}</span>
          <span>{selectedCountry.dial_code}</span>
          <svg className="w-2.5 h-2.5 ms-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 10 6">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 4 4 4-4"/>
          </svg>
        </button>
        
        <input
          type="tel"
          className={`block p-2.5 w-full z-20 text-sm text-gray-900 bg-white rounded-r-lg border-l-0 border border-gray-300 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:border-primary-500 outline-none ${error ? 'border-red-500' : ''}`}
          placeholder="50 000 0000"
          value={displayValue}
          onChange={handleNumberChange}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500 font-semibold">{error}</p>}

      {isOpen && (
        <div className="absolute z-50 mt-1 w-72 bg-white divide-y divide-gray-100 rounded-lg shadow-xl dark:bg-gray-700 max-h-64 flex flex-col start-0" dir="rtl">
          <div className="p-3">
            <div className="relative">
              <input 
                type="text" 
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white" 
                placeholder="بحث..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          <ul className="py-2 text-sm text-gray-700 dark:text-gray-200 overflow-y-auto flex-1 custom-scrollbar">
            {filteredCountries.map((country) => (
              <li key={country.code}>
                <button
                  type="button"
                  className="inline-flex w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white text-start items-center justify-between"
                  onClick={() => handleCountrySelect(country)}
                >
                  <div className="flex items-center">
                    <span className="me-2 text-xl">{country.flag}</span>
                    <span className="font-medium">{country.name}</span>
                  </div>
                  <span className="text-gray-500 dark:text-gray-400 dir-ltr text-xs">{country.dial_code}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 ${className || ''}`}>
    {children}
  </div>
);

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[80vh]">
          {children}
        </div>
      </div>
    </div>
  );
};