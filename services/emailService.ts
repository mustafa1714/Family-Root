import emailjs from '@emailjs/browser';

// --- CONFIGURATION ---
// قم بالتسجيل في https://www.emailjs.com/ للحصول على هذه المفاتيح مجاناً
// وضعها هنا لتفعيل الإرسال الحقيقي
const SERVICE_ID = "YOUR_SERVICE_ID";      
const TEMPLATE_ID = "YOUR_TEMPLATE_ID";    
const PUBLIC_KEY = "YOUR_PUBLIC_KEY";      

export const emailService = {
  /**
   * Sends an automated email containing login credentials using EmailJS.
   */
  sendWelcomeEmail: async (name: string, email: string, link: string, tempPass: string): Promise<boolean> => {
    
    // If keys are still placeholders, simulate success
    if (SERVICE_ID === "YOUR_SERVICE_ID") {
        console.log(`%c[EmailJS Simulation]`, "color: #20bf6b; font-weight: bold;");
        console.log(`To: ${email}\nLink: ${link}\nPass: ${tempPass}`);
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network request
        return true;
    }

    try {
      const templateParams = {
        to_name: name,
        to_email: email,
        login_link: link,
        temp_password: tempPass,
        reply_to: 'support@family-roots.app'
      };

      await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      return true;
    } catch (error) {
      console.error("EmailJS Error:", error);
      throw new Error("فشل إرسال البريد الإلكتروني تلقائياً. يرجى التحقق من إعدادات الخدمة.");
    }
  },

  // Stub for interface compatibility
  sendOtpEmail: async () => { return true; }
};