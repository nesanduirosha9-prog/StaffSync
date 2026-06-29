// Renders the shared topbar + sidebar shell.
// Usage: <div id="appShell" data-active="timetable" data-title="Timetable Management"></div>
(function () {
  const NAV = [
    { key: 'timetable',     label: 'Timetable Management', href: 'dashboard.html',     icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
    { key: 'courses',       label: 'Course Management',    href: 'courses.html',       icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { key: 'lecturers',     label: 'Lecturer Management',  href: 'lecturers.html',     icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
    { key: 'junior-staff',  label: 'Junior Staff',         href: 'junior-staff.html',  icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
    { key: 'lecture-halls', label: 'Lecture Halls',        href: 'lecture-halls.html', icon: '<path d="M3 21h18"/><path d="M5 21V7"/><path d="M19 21V7"/><path d="M5 7h14"/><path d="M8 7V3h8v4"/>' },
    { key: 'notifications', label: 'Notifications',        href: 'notifications.html', icon: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
    { key: 'settings',      label: 'Settings',             href: 'settings.html',      icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>' },
  ];

  function svg(inner) {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  }

  window.renderShell = function () {
    const el = document.getElementById('appShell');
    if (!el) return;
    const active = el.dataset.active;
    const title  = el.dataset.title || 'Dashboard';

    const navHtml = NAV.map(n =>
      `<a class="nav-item ${n.key === active ? 'active' : ''}" href="${n.href}">
         <span class="nav-icon">${svg(n.icon)}</span><span>${n.label}</span>
       </a>`).join('');

    // Determine initial icon based on current theme
    const isDark = (localStorage.getItem('ss-theme') || 'light') === 'dark';

    el.outerHTML = `
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-brand">
          <div class="logo">U</div><span>Staff Portal</span>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-label">Workspace</div>
          ${navHtml}
        </nav>
        <div class="sidebar-foot">Timetable Officer · v1.0</div>
        <button class="sidebar-arrow-toggle" id="sidebarArrowToggle" onclick="toggleSidebar()" title="Toggle sidebar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
      </aside>
      <div class="sidebar-overlay" id="sidebarOverlay" onclick="toggleMobileSidebar()"></div>
      <header class="topbar">
        <div class="topbar-left">
          <button id="sidebarToggle" class="icon-btn sidebar-toggle" title="Toggle sidebar" onclick="toggleSidebar()">
            ${svg('<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>')}
          </button>
          <h1>${title}</h1>
        </div>
        <div class="topbar-right">
          <!-- Theme toggle -->
          <button id="themeToggleBtn" class="theme-toggle" title="Toggle dark / light theme" onclick="toggleTheme()">
            ${isDark ? '☀️' : '🌙'}
          </button>
          <button class="icon-btn" title="Notifications" onclick="location.href='notifications.html'">
            ${svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>')}
            <span class="dot"></span>
          </button>
          <div class="profile-menu" onclick="toggleProfileMenu(event)">
            <div class="avatar">TO</div>
            <span class="profile-name">Timetable Officer</span>
          </div>
          <button class="icon-btn" title="Logout" onclick="logout()">
            ${svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>')}
          </button>
        </div>
      </header>`;
  };

  window.logout = function () {
    toast('Signing out…');
    setTimeout(() => location.href = 'index.html', 500);
  };
  window.toggleProfileMenu = function () { toast('Profile menu (prototype)'); };

document.addEventListener('DOMContentLoaded', renderShell);
  })();

  window.toggleSidebar = function () {
    const app = document.querySelector('.app');
    const isMobile = window.innerWidth <= 860;
    if (isMobile) {
      toggleMobileSidebar();
    } else {
      app.classList.toggle('sidebar-collapsed');
    }
  };

  window.toggleMobileSidebar = function () {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar && overlay) {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    }
  };

  // Close mobile sidebar on navigation click
  document.addEventListener('click', function (e) {
    if (e.target.closest('.sidebar .nav-item')) {
      document.getElementById('sidebar')?.classList.remove('open');
      document.getElementById('sidebarOverlay')?.classList.remove('open');
    }
  });
