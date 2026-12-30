/* mawqii-presets.js — ضبط جاهز لأعمدة التطبيقات القديمة
   نسخة ١ — ٣٠ ديسمبر ٢٠٢٦
   كل ضبط هنا هو أحسن اللي نعرفه عن ملف التصدير، مش وعد: لو الأعمدة مختلفة،
   شاشة الضبط بتخليك تصحّحها مرة واحدة والتطبيق بيحفظها. */
(function (global) {
  'use strict';

  var PRESETS = [
    /* ---------- تتبع البيبي ---------- */
    {
      id: 'nara',
      app: 'babytracker',
      label: 'Nara Baby',
      note: 'Account ← Family ← الطفل ← Export Data. الملف CSV، وفيه عمود Type وكل حاجة بعده.',
      columns: {
        child: ['Profile Name', 'Profile', 'Child', 'Baby'],
        date: ['Start Date/time', 'Start Date', 'Date', 'Time'],
        type: ['Type', 'Activity Type', 'Event'],
        amount: ['[Bottle] Amount', '[Nursing] Amount', '[Pumping] Amount', 'Amount', 'Quantity'],
        unit: ['[Bottle] Unit', 'Unit'],
        note: ['Note', 'Notes'],
        birthDate: ['[Profile] Birth Date', 'Birth Date', 'DOB']
      }
    },
    {
      id: 'huckleberry',
      app: 'babytracker',
      label: 'Huckleberry',
      note: 'بروفايل الطفل ← Export tracking data as CSV (بيوصل بالإيميل، اللينك ٢٤ ساعة).',
      columns: {
        child: ['Child', 'Baby', 'Profile', 'Name'],
        date: ['Start', 'Start Time', 'Date', 'Time', 'Started At'],
        type: ['Type', 'Activity', 'Category'],
        amount: ['Amount', 'Quantity', 'Volume'],
        unit: ['Unit', 'Units'],
        note: ['Notes', 'Note', 'Comments'],
        birthDate: ['Birth Date', 'Date of Birth', 'DOB']
      }
    },
    {
      id: 'babytracker',
      app: 'babytracker',
      label: 'Baby Tracker (Nighp)',
      note: 'Settings ← CSV export (مدفوع في التطبيق). بيطلع ملف مضغوط فيه شيت لكل نوع، افتحه وحوّل الشيت لـ CSV.',
      columns: {
        child: ['Baby', 'Child', 'Name'],
        date: ['Date', 'Time', 'Start', 'Start Time'],
        type: ['Type', 'Activity', 'Event'],
        amount: ['Amount', 'Quantity', 'Volume'],
        unit: ['Unit', 'Units'],
        note: ['Note', 'Notes', 'Comment'],
        birthDate: ['Birthday', 'Birth Date', 'DOB']
      }
    },
    {
      id: 'babydaybook',
      app: 'babytracker',
      label: 'Baby Daybook',
      note: 'Export من الإعدادات — بيطلع قاعدة البيانات، وحوّلها CSV. فيه كمان تصدير PDF للدكتور.',
      columns: {
        child: ['Baby', 'Child', 'Name', 'Profile'],
        date: ['Start', 'Date', 'Time', 'Started'],
        type: ['Type', 'Activity', 'Event'],
        amount: ['Amount', 'Quantity', 'Value'],
        unit: ['Unit', 'Units'],
        note: ['Note', 'Notes', 'Comment'],
        birthDate: ['Birthday', 'Birth Date', 'DOB']
      }
    },
    {
      id: 'talli',
      app: 'babytracker',
      label: 'Talli',
      note: 'More ← Export Data (خاصية Premium). الملف بيوصل بالإيميل على نفس الحساب.',
      columns: {
        child: ['Child', 'Baby', 'Name'],
        date: ['Date', 'Time', 'Start'],
        type: ['Type', 'Event', 'Activity'],
        amount: ['Amount', 'Quantity', 'Value'],
        unit: ['Unit', 'Units'],
        note: ['Note', 'Notes'],
        birthDate: ['Birth Date', 'DOB', 'Birthday']
      }
    },

    /* ---------- الموقع: شيتات إكسل ---------- */
    {
      id: 'takeoff-ar',
      app: 'elmawqii',
      label: 'شيت حصر (عربي)',
      note: 'أعمدة الحصر المتعارف عليها في مصر: البند، الوحدة، الكمية، السعر.',
      columns: {
        item: ['البند', 'بند الأعمال', 'البيان', 'الوصف', 'اسم البند', 'Item', 'Description'],
        unit: ['الوحدة', 'وحدة', 'Unit', 'UOM'],
        qty: ['الكمية', 'كمية', 'العدد', 'Qty', 'Quantity'],
        price: ['السعر', 'سعر الوحدة', 'فردة السعر', 'سعر الفردة', 'Unit Price', 'Rate', 'Price'],
        total: ['الإجمالي', 'القيمة', 'القيمة الإجمالية', 'Total', 'Amount'],
        note: ['ملاحظات', 'ملاحظة', 'Notes', 'Remarks']
      }
    },
    {
      id: 'invoice-ar',
      app: 'elmawqii',
      label: 'مستخلص (عربي)',
      note: 'مستخلص شهري: رقم، تاريخ، بنود، إجمالي.',
      columns: {
        number: ['رقم المستخلص', 'المستخلص', 'رقم', 'No', 'Number', 'Invoice'],
        date: ['التاريخ', 'تاريخ المستخلص', 'Date'],
        item: ['البند', 'البيان', 'الوصف', 'Item', 'Description'],
        qty: ['الكمية', 'العدد', 'Qty', 'Quantity'],
        price: ['السعر', 'سعر الوحدة', 'Unit Price', 'Rate'],
        total: ['الإجمالي', 'القيمة', 'Total', 'Amount'],
        project: ['المشروع', 'الموقع', 'Project', 'Site']
      }
    },
    {
      id: 'checklist-ar',
      app: 'sitechecklist',
      label: 'بنود استلام (عربي)',
      note: 'شيت بنود استلام: المرحلة، البند، الحالة.',
      columns: {
        stage: ['المرحلة', 'مرحلة', 'Stage', 'Phase'],
        item: ['البند', 'البيان', 'Item', 'Description'],
        status: ['الحالة', 'النتيجة', 'Status', 'Result'],
        note: ['ملاحظات', 'ملاحظة', 'Notes'],
        date: ['التاريخ', 'Date']
      }
    },

    /* ---------- عام ---------- */
    {
      id: 'generic',
      app: '*',
      label: 'ملف عام',
      note: 'أي CSV أو Excel — بتظبط الأعمدة بنفسك مرة واحدة.',
      columns: {}
    }
  ];

  var api = {
    all: PRESETS,
    forApp: function (appId) {
      return PRESETS.filter(function (p) { return p.app === appId || p.app === '*'; });
    },
    byId: function (id) {
      for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return PRESETS[i];
      return null;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.MawqiiPresets = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
