export type Language = 'en' | 'ar';

export const translations = {
  en: {
    // Common
    welcomeBack: 'Welcome back',
    settings: 'Settings',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    confirm: 'Confirm',
    back: 'Back',
    loading: 'Loading...',
    
    // Navigation
    home: 'Home',
    profile: 'Profile',
    safety: 'Safety',
    
    // Home Page
    pressForEmergency: 'Press to alert emergency contacts instantly with your location.',
    emergencyContacts: 'Emergency Contacts',
    manage: 'Manage',
    noContacts: 'No contacts yet',
    addContact: 'Add Contact',
    gpsActive: 'GPS Signal Active',
    gettingLocation: 'Getting location...',
    tapToEnableGPS: 'Tap to enable GPS',
    yourLocation: 'Your location',
    accuracy: 'Accuracy',
    
    // Contacts Page
    emergencyContactsTitle: 'Emergency Contacts',
    name: 'Name',
    relationship: 'Relationship',
    phoneNumber: 'Phone Number',
    addEmergencyContact: 'Add emergency contacts',
    removeContact: 'Remove Contact?',
    removeContactDesc: 'This will remove from your emergency contacts.',
    remove: 'Remove',
    setPrimary: 'Set as primary',
    
    // Settings
    notifications: 'Notifications',
    pushNotifications: 'Push Notifications',
    receiveAlerts: 'Receive emergency alerts',
    soundAlerts: 'Sound Alerts',
    playSoundForAlerts: 'Play sound for alerts',
    vibration: 'Vibration',
    vibrateOnAlerts: 'Vibrate on alerts',
    appearance: 'Appearance',
    darkMode: 'Dark Mode',
    useDarkTheme: 'Use dark theme',
    language: 'Language',
    selectLanguage: 'Select language',
    english: 'English',
    arabic: 'العربية',
    security: 'Security',
    faceId: 'Face ID / Biometric',
    useBiometric: 'Use biometric authentication',
    smsTest: 'SMS Test',
    verifyTwilio: 'Verify Twilio settings',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
    version: 'Version',
    
    // Profile
    editProfile: 'Edit Profile',
    fullName: 'Full Name',
    age: 'Age',
    bloodType: 'Blood Type',
    medicalConditions: 'Medical Conditions',
    logout: 'Log Out',
    
    // Emergency
    alertSent: 'Alert Sent',
    elapsedTime: 'Elapsed Time',
    callEmergencyContact: 'Call Emergency Contact',
    cancelAlert: 'Cancel Alert',
    
    // SMS Test
    smsTestTitle: 'SMS Test',
    twilioSettings: 'Twilio Settings Test',
    testSmsDesc: 'Use this page to test SMS sending without triggering emergency.',
    phoneInternational: 'Phone Number (International format)',
    messageText: 'Message Text',
    sendTestMessage: 'Send Test Message',
    sending: 'Sending...',
    sentSuccess: 'Message sent successfully! ✅',
    sendFailed: 'Send failed',
    connectionError: 'Connection error',
    troubleshootingGuide: 'Troubleshooting Guide',
    error401: 'Error 401 - Authentication Error',
    error401Desc: 'Twilio credentials are incorrect. Make sure:',
    error401Tip1: 'TWILIO_ACCOUNT_SID starts with AC',
    error401Tip2: 'TWILIO_AUTH_TOKEN is Auth Token not API Key',
    error400: 'Error 400 - Bad Request',
    error400Desc: 'Invalid phone number or sender number not activated.',
    error500: 'Error 500 - Server Error',
    error500Desc: 'Server issue. Check Secrets settings.',
    openTwilioConsole: 'Open Twilio Console ↗',
    
    // Customer Support
    customerSupport: 'Customer Support',
    contactUs: 'Contact us for help',
    supportEmail: 'Email Support',
    supportPhone: 'Phone Support',
    supportChat: 'Live Chat',
    faq: 'FAQ',
    helpCenter: 'Help Center',
    sendMessage: 'Send Message',
    yourMessage: 'Your Message',
    messageSent: 'Message sent successfully',
    messageFailed: 'Failed to send message',
    
    // Smart Safety
    safetyMonitoring: 'Safety Monitoring',
    fallDetection: 'Fall Detection',
    fallDetectionDesc: 'Automatically detect falls using device sensors',
    inactivityMonitoring: 'Inactivity Monitoring',
    inactivityMonitoringDesc: 'Alert if no movement detected for extended period',
    smartSafetyEnabled: 'Smart Safety Features',
    smartSafetyDesc: 'Enable automatic emergency detection',
    areYouOkay: 'Are you okay?',
    imOkay: "Yes, I'm Okay",
    needHelp: 'I Need Help!',
    fallDetected: 'Fall Detected!',
    inactivityDetected: 'No Activity Detected',
    autoAlertIn: 'Auto alert in',
    seconds: 'seconds',
  },
  ar: {
    // Common
    welcomeBack: 'مرحباً بك',
    settings: 'الإعدادات',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    add: 'إضافة',
    confirm: 'تأكيد',
    back: 'رجوع',
    loading: 'جاري التحميل...',
    
    // Navigation
    home: 'الرئيسية',
    profile: 'الملف الشخصي',
    safety: 'الأمان',
    
    // Home Page
    pressForEmergency: 'اضغط لتنبيه جهات الاتصال الطارئة فوراً مع موقعك.',
    emergencyContacts: 'جهات اتصال الطوارئ',
    manage: 'إدارة',
    noContacts: 'لا توجد جهات اتصال',
    addContact: 'إضافة جهة اتصال',
    gpsActive: 'إشارة GPS نشطة',
    gettingLocation: 'جاري تحديد الموقع...',
    tapToEnableGPS: 'اضغط لتفعيل GPS',
    yourLocation: 'موقعك',
    accuracy: 'الدقة',
    
    // Contacts Page
    emergencyContactsTitle: 'جهات اتصال الطوارئ',
    name: 'الاسم',
    relationship: 'العلاقة',
    phoneNumber: 'رقم الهاتف',
    addEmergencyContact: 'أضف جهات اتصال للطوارئ',
    removeContact: 'حذف جهة الاتصال؟',
    removeContactDesc: 'سيتم حذف من جهات اتصال الطوارئ.',
    remove: 'حذف',
    setPrimary: 'تعيين كأساسي',
    
    // Settings
    notifications: 'الإشعارات',
    pushNotifications: 'إشعارات الدفع',
    receiveAlerts: 'استقبال تنبيهات الطوارئ',
    soundAlerts: 'تنبيهات صوتية',
    playSoundForAlerts: 'تشغيل صوت للتنبيهات',
    vibration: 'الاهتزاز',
    vibrateOnAlerts: 'اهتزاز عند التنبيهات',
    appearance: 'المظهر',
    darkMode: 'الوضع الداكن',
    useDarkTheme: 'استخدام السمة الداكنة',
    language: 'اللغة',
    selectLanguage: 'اختر اللغة',
    english: 'English',
    arabic: 'العربية',
    security: 'الأمان',
    faceId: 'Face ID / البصمة',
    useBiometric: 'استخدام المصادقة البيومترية',
    smsTest: 'اختبار SMS',
    verifyTwilio: 'تحقق من إعدادات Twilio',
    privacyPolicy: 'سياسة الخصوصية',
    termsOfService: 'شروط الخدمة',
    version: 'الإصدار',
    
    // Profile
    editProfile: 'تعديل الملف الشخصي',
    fullName: 'الاسم الكامل',
    age: 'العمر',
    bloodType: 'فصيلة الدم',
    medicalConditions: 'الحالات الطبية',
    logout: 'تسجيل الخروج',
    
    // Emergency
    alertSent: 'تم إرسال التنبيه',
    elapsedTime: 'الوقت المنقضي',
    callEmergencyContact: 'اتصل بجهة الطوارئ',
    cancelAlert: 'إلغاء التنبيه',
    
    // SMS Test
    smsTestTitle: 'اختبار SMS',
    twilioSettings: 'اختبار إعدادات Twilio',
    testSmsDesc: 'استخدم هذه الصفحة لاختبار إرسال رسالة SMS دون تفعيل حالة الطوارئ.',
    phoneInternational: 'رقم الهاتف (بالصيغة الدولية)',
    messageText: 'نص الرسالة',
    sendTestMessage: 'إرسال رسالة اختبارية',
    sending: 'جاري الإرسال...',
    sentSuccess: 'تم إرسال الرسالة بنجاح! ✅',
    sendFailed: 'فشل الإرسال',
    connectionError: 'خطأ في الاتصال',
    troubleshootingGuide: 'دليل استكشاف الأخطاء',
    error401: 'خطأ 401 - خطأ في المصادقة',
    error401Desc: 'بيانات اعتماد Twilio غير صحيحة. تأكد من:',
    error401Tip1: 'TWILIO_ACCOUNT_SID يبدأ بـ AC',
    error401Tip2: 'TWILIO_AUTH_TOKEN هو Auth Token وليس API Key',
    error400: 'خطأ 400 - طلب غير صالح',
    error400Desc: 'رقم الهاتف غير صالح أو رقم المرسل غير مفعل.',
    error500: 'خطأ 500 - خطأ في الخادم',
    error500Desc: 'مشكلة في الخادم. تحقق من إعدادات الـ Secrets.',
    openTwilioConsole: 'افتح لوحة تحكم Twilio ↗',
    
    // Customer Support
    customerSupport: 'خدمة العملاء',
    contactUs: 'تواصل معنا للمساعدة',
    supportEmail: 'دعم البريد الإلكتروني',
    supportPhone: 'دعم الهاتف',
    supportChat: 'الدردشة المباشرة',
    faq: 'الأسئلة الشائعة',
    helpCenter: 'مركز المساعدة',
    sendMessage: 'إرسال رسالة',
    yourMessage: 'رسالتك',
    messageSent: 'تم إرسال الرسالة بنجاح',
    messageFailed: 'فشل إرسال الرسالة',
    
    // Smart Safety
    safetyMonitoring: 'مراقبة السلامة',
    fallDetection: 'كشف السقوط',
    fallDetectionDesc: 'اكتشاف السقوط تلقائياً باستخدام حساسات الجهاز',
    inactivityMonitoring: 'مراقبة النشاط',
    inactivityMonitoringDesc: 'تنبيه في حالة عدم وجود حركة لفترة طويلة',
    smartSafetyEnabled: 'ميزات السلامة الذكية',
    smartSafetyDesc: 'تفعيل الكشف التلقائي عن الطوارئ',
    areYouOkay: 'هل أنت بخير؟',
    imOkay: 'نعم، أنا بخير',
    needHelp: 'أحتاج مساعدة!',
    fallDetected: 'تم اكتشاف سقوط!',
    inactivityDetected: 'لم يتم اكتشاف نشاط',
    autoAlertIn: 'تنبيه تلقائي خلال',
    seconds: 'ثانية',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export const useTranslation = (language: Language) => {
  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };
  
  return { t };
};
