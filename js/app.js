// Shared prototype JS
(function () {

  // ── Shared Course Catalog ──────────────────────────────────────────────────
  // Single source of truth used by courses.html and lecturers.html
  window.COURSES_CATALOG = [
    { code:'CS1010', name:'Intro to Programming',          credits:4, year:'Year 1', prog:'CS', sessionTypes:['Lecture','Tutorial','Lab'] },
    { code:'CS1020', name:'Computer Systems',              credits:3, year:'Year 1', prog:'CS', sessionTypes:['Lecture','Lab'] },
    { code:'MA1010', name:'Discrete Mathematics',          credits:3, year:'Year 1', prog:'CS', sessionTypes:['Lecture','Tutorial'] },
    { code:'EN1010', name:'Technical English',             credits:2, year:'Year 1', prog:'CS', sessionTypes:['Lecture'] },
    { code:'CS2010', name:'Data Structures',               credits:4, year:'Year 2', prog:'CS', sessionTypes:['Lecture','Tutorial','Lab'] },
    { code:'CS2020', name:'Algorithms',                    credits:3, year:'Year 2', prog:'CS', sessionTypes:['Lecture','Tutorial'] },
    { code:'SE2010', name:'Software Engineering',          credits:3, year:'Year 2', prog:'CS', sessionTypes:['Lecture','Tutorial'] },
    { code:'DB2010', name:'Database Systems',              credits:3, year:'Year 2', prog:'CS', sessionTypes:['Lecture','Lab'] },
    { code:'CS3010', name:'Operating Systems',             credits:3, year:'Year 3', prog:'CS', sessionTypes:['Lecture','Lab'] },
    { code:'CS3020', name:'Computer Networks',             credits:3, year:'Year 3', prog:'CS', sessionTypes:['Lecture','Lab'] },
    { code:'AI3010', name:'Artificial Intelligence',       credits:3, year:'Year 3', prog:'CS', sessionTypes:['Lecture','Practical'] },
    { code:'CS4010', name:'Final Year Project I',          credits:6, year:'Year 4', prog:'CS', sessionTypes:['Lecture','Tutorial','Practical'] },
    { code:'CS4020', name:'Cloud Computing',               credits:3, year:'Year 4', prog:'CS', sessionTypes:['Lecture','Tutorial'] },
    { code:'IS1010', name:'Intro to Information Systems',  credits:3, year:'Year 1', prog:'IS', sessionTypes:['Lecture','Tutorial'] },
    { code:'IS1020', name:'Web Fundamentals',              credits:3, year:'Year 1', prog:'IS', sessionTypes:['Lecture','Lab'] },
    { code:'BM1010', name:'Business Management',           credits:3, year:'Year 1', prog:'IS', sessionTypes:['Lecture','Tutorial'] },
    { code:'IS2010', name:'Systems Analysis',              credits:3, year:'Year 2', prog:'IS', sessionTypes:['Lecture','Tutorial'] },
    { code:'IS2020', name:'Database Management',           credits:3, year:'Year 2', prog:'IS', sessionTypes:['Lecture','Lab'] },
    { code:'IS3010', name:'Enterprise Systems',            credits:3, year:'Year 3', prog:'IS', sessionTypes:['Lecture','Tutorial'] },
    { code:'IS3020', name:'Business Intelligence',         credits:3, year:'Year 3', prog:'IS', sessionTypes:['Lecture','Lab'] },
    { code:'IS4010', name:'IS Strategy & Governance',      credits:3, year:'Year 4', prog:'IS', sessionTypes:['Lecture','Tutorial'] },
  ];

  window.LECTURER_DATA = [
    { id:'L001', code:'AMD', name:'Dr. A. Perera',       email:'amd@email.com',       dept:'Computing',          courses:['CS1010','CS2020'] },
    { id:'L002', code:'KSL', name:'Dr. K. Silva',         email:'ksl@email.com',       dept:'Computing',          courses:['CS2010','AI3010'] },
    { id:'L003', code:'RFN', name:'Dr. R. Fonseka',       email:'rfn@email.com',       dept:'Mathematics',        courses:['MA1010'] },
    { id:'L004', code:'MLY', name:'Dr. M. Liyanage',      email:'mly@email.com',       dept:'Computing',          courses:['SE2010','CS4010'] },
    { id:'L005', code:'PWS', name:'Dr. P. Wijesinghe',    email:'pws@email.com',       dept:'Information Systems', courses:['DB2010','CS4020'] },
    { id:'L006', code:'SBD', name:'Dr. S. Bandara',       email:'sbd@email.com',       dept:'Information Systems', courses:['IS1010','IS2010'] },
    { id:'L007', code:'LHW', name:'Mrs. L. Hewage',       email:'lhw@email.com',       dept:'Management',         courses:['BM1010','IS3010'] },
    { id:'L008', code:'NJY', name:'Dr. N. Jayasinghe',    email:'njy@email.com',       dept:'Computing',          courses:['CS1020','CS3020'] },
  ];

  window.JUNIOR_STAFF_DATA = [
    { id:'J001', code:'NPR', name:'Ms. N. Perera', email:'nperera@email.com', dept:'Computing', courses:['CS1010','IS1010'] },
    { id:'J002', code:'KRA', name:'Mr. K. Ranasinghe', email:'kranasinghe@email.com', dept:'Computing', courses:['CS2010','DB2010'] },
    { id:'J003', code:'MTH', name:'Ms. M. Tharanga', email:'mtharanga@email.com', dept:'Information Systems', courses:['IS2010','IS3010'] },
  ];

  window.LECTURE_HALLS = [
    { name:'LH-A101', capacity:120, type:'Lecture Hall' },
    { name:'LH-A102', capacity:100, type:'Lecture Hall' },
    { name:'LH-A201', capacity:120, type:'Lecture Hall' },
    { name:'LH-A203', capacity:80, type:'Tutorial Room' },
    { name:'LAB-1', capacity:40, type:'Laboratory' },
    { name:'LAB-2', capacity:40, type:'Laboratory' },
    { name:'LAB-3', capacity:40, type:'Laboratory' },
    { name:'LH-B101', capacity:120, type:'Lecture Hall' },
    { name:'LH-B201', capacity:120, type:'Lecture Hall' },
    { name:'LH-B301', capacity:90, type:'Lecture Hall' },
  ];

  window.getCourseByCode = function (code) {
    return (window.COURSES_CATALOG || []).find(c => c.code === code) || null;
  };

  window.getCourseSessionTypes = function (code) {
    const course = window.getCourseByCode(code);
    return (course && course.sessionTypes && course.sessionTypes.length)
      ? course.sessionTypes
      : ['Lecture','Tutorial','Lab','Practical'];
  };

  window.getLecturersForCourse = function (code) {
    return (window.LECTURER_DATA || [])
      .filter(l => (l.courses || []).includes(code))
      .map(l => l.name);
  };

  window.getAssignedLecturerForCourse = function (code) {
    const lecturers = window.LECTURER_DATA || [];
    const matches = lecturers.filter(l => (l.courses || []).includes(code));
    return matches[0] || null;
  };

  window.getAssistantStaffForCourse = function (code) {
    const staff = window.JUNIOR_STAFF_DATA || [];
    return staff.filter(item => (item.courses || []).includes(code));
  };

  window.getSuggestedSessionColor = function (type) {
    const map = { Lecture: 1, Tutorial: 2, Lab: 3, Practical: 4 };
    return map[type] || 1;
  };

  // ── Theme Management ───────────────────────────────────────────────────────
  window.initTheme = function () {
    const saved = localStorage.getItem('ss-theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  };
  window.toggleTheme = function () {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ss-theme', next);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
  };
  // Apply theme immediately (before shell renders) to avoid flash
  initTheme();

  // ── OTP input behaviour ────────────────────────────────────────────────────
  window.setupOtp = function (containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const inputs = wrap.querySelectorAll('input');
    inputs.forEach((inp, i) => {
      inp.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 1);
        if (e.target.value && i < inputs.length - 1) inputs[i + 1].focus();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && i > 0) inputs[i - 1].focus();
      });
      inp.addEventListener('paste', (e) => {
        e.preventDefault();
        const d = (e.clipboardData.getData('text') || '').replace(/[^0-9]/g, '').slice(0, inputs.length);
        d.split('').forEach((ch, idx) => { if (inputs[idx]) inputs[idx].value = ch; });
        if (inputs[Math.min(d.length, inputs.length - 1)]) {
          inputs[Math.min(d.length, inputs.length - 1)].focus();
        }
      });
    });
  };

  // ── Toast ──────────────────────────────────────────────────────────────────
  window.toast = function (msg) {
    let t = document.getElementById('__toast');
    if (!t) {
      t = document.createElement('div');
      t.id = '__toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  };

  window.simulatePasskey = function (cb) {
    toast('Authenticating with biometrics…');
    setTimeout(() => { toast('Passkey verified ✓'); if (cb) cb(); }, 900);
  };
})();
