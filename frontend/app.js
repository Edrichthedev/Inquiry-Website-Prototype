(() => {
  "use strict";

  const DATA_KEY = "classquery_demo_data_v1";
  const SESSION_KEY = "classquery_demo_session";
  const CATEGORIES = [
    "Academic Concerns", "Assignments and Activities", "Grades and Assessments",
    "Attendance", "Class Schedule", "School Requirements", "Other Concerns"
  ];
  const STATUSES = ["Pending", "In Progress", "Answered", "Closed"];
  const app = document.getElementById("app");
  const toastRegion = document.getElementById("toast-region");
  const ui = { route: "dashboard", detailId: "", query: "", statusFilter: "All statuses", sort: "newest", mobileMenuOpen: false };

  const icons = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    inbox: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 13h5l2 3h4l2-3h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
    back: '<path d="m15 18-6-6 6-6"/><path d="M20 12H9"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };

  function icon(name) {
    return `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.file}</svg></span>`;
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function daysAgo(days, hour = 10) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(hour, 15, 0, 0);
    return date.toISOString();
  }

  function createInitialData() {
    const users = [
      { id: "student-ava", name: "Ava Martinez", email: "ava@classquery.demo", studentId: "2024001", role: "student" },
      { id: "student-noah", name: "Noah Williams", email: "noah@classquery.demo", studentId: "2024002", role: "student" },
      { id: "student-mia", name: "Mia Chen", email: "mia@classquery.demo", studentId: "2024003", role: "student" },
      { id: "teacher-lee", name: "Ms. Jordan Lee", email: "teacher@classquery.demo", studentId: "", role: "teacher" }
    ];
    const inquiries = [
      {
        id: "CQ-24081", studentId: "student-ava", category: "Assignments and Activities",
        subject: "Clarification on the history project sources", message: "Hi Ms. Lee, for the history project, can we include online museum archives as primary sources? I found a collection that might fit but wanted to check before I start.", status: "Answered",
        createdAt: daysAgo(1), response: "Absolutely, museum archives are a great primary source. Please include the archive name, collection title, and a working link in your bibliography.", responseAt: daysAgo(0, 9)
      },
      {
        id: "CQ-24080", studentId: "student-noah", category: "Grades and Assessments",
        subject: "Question about the last quiz score", message: "I noticed my last quiz score is lower than I expected. Could I review which questions I missed after class this week?", status: "In Progress",
        createdAt: daysAgo(2), response: "Thanks for checking in, Noah. I am reviewing the answer sheets and will bring yours to our next class.", responseAt: daysAgo(1, 14)
      },
      {
        id: "CQ-24079", studentId: "student-mia", category: "Class Schedule",
        subject: "Confirming Friday's review session", message: "Will the review session this Friday take place in our usual classroom, or should we meet somewhere else?", status: "Pending",
        createdAt: daysAgo(3), response: "", responseAt: ""
      },
      {
        id: "CQ-24078", studentId: "student-ava", category: "Attendance",
        subject: "Make-up work after Monday's absence", message: "I was out sick on Monday and wanted to ask which notes or activities I should catch up on before our next lesson.", status: "Answered",
        createdAt: daysAgo(5), response: "I hope you are feeling better! Please review pages 42–45 and complete the short reflection posted in the class folder. Let me know if you need a printed copy.", responseAt: daysAgo(4, 11)
      },
      {
        id: "CQ-24077", studentId: "student-noah", category: "School Requirements",
        subject: "Where to submit the permission form", message: "Should the signed field trip permission form be handed in during class or uploaded online?", status: "Closed",
        createdAt: daysAgo(8), response: "Please hand the signed form to me at the start of class. Thank you!", responseAt: daysAgo(7, 13)
      },
      {
        id: "CQ-24076", studentId: "student-mia", category: "Academic Concerns",
        subject: "Extra practice for fractions", message: "I am still finding equivalent fractions a little tricky. Are there any extra problems I can work through before the test?", status: "Pending",
        createdAt: daysAgo(9), response: "", responseAt: ""
      }
    ];
    const notifications = [
      { id: "N-01", userId: "student-ava", inquiryId: "CQ-24081", title: "Your teacher replied", message: "Ms. Lee responded to “Clarification on the history project sources.”", createdAt: daysAgo(0, 9), read: false },
      { id: "N-02", userId: "student-ava", inquiryId: "CQ-24078", title: "Inquiry answered", message: "Your question about make-up work has been answered.", createdAt: daysAgo(4, 11), read: true },
      { id: "N-03", userId: "student-noah", inquiryId: "CQ-24080", title: "Status updated", message: "Your inquiry is now In Progress.", createdAt: daysAgo(1, 14), read: false },
      { id: "N-04", userId: "student-mia", inquiryId: "CQ-24079", title: "Inquiry submitted", message: "Your question about Friday's review session was submitted.", createdAt: daysAgo(3), read: true },
      { id: "N-05", userId: "teacher-lee", inquiryId: "CQ-24079", title: "New student inquiry", message: "Mia Chen submitted “Confirming Friday's review session.”", createdAt: daysAgo(3), read: false }
    ];
    return { users, inquiries, notifications };
  }

  function readData() {
    const stored = localStorage.getItem(DATA_KEY);
    if (!stored) {
      const initial = createInitialData();
      localStorage.setItem(DATA_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(stored);
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.inquiries) || !Array.isArray(parsed.notifications)) {
      throw new Error("Saved ClassQuery demo data is invalid. Clear the classquery_demo_data_v1 browser storage entry to restart.");
    }
    return parsed;
  }

  let data;
  try {
    data = readData();
  } catch (error) {
    console.error("Could not load ClassQuery demo data:", error);
    app.innerHTML = '<div class="empty-state"><strong>Could not load demo data</strong>Check the browser console for details, then refresh after clearing this prototype’s saved data.</div>';
    return;
  }

  function currentUser() {
    const sessionId = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return data.users.find(user => user.id === sessionId) || null;
  }

  function persistData() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Could not save ClassQuery demo data:", error);
      showToast("Changes could not be saved in this browser.", "error");
      return false;
    }
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast${type === "error" ? " toast-error" : ""}`;
    toast.innerHTML = `<span class="toast-mark" aria-hidden="true">${type === "error" ? "!" : "✓"}</span><span>${escapeHTML(message)}</span>`;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3600);
  }

  function initials(name) {
    return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  }

  function formatDate(value, options = { month: "short", day: "numeric", year: "numeric" }) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("en", options).format(date);
  }

  function timeAgo(value) {
    const elapsed = Date.now() - new Date(value).getTime();
    if (!Number.isFinite(elapsed)) return "Recently";
    const days = Math.floor(elapsed / 86400000);
    if (days < 1) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    return formatDate(value, { month: "short", day: "numeric" });
  }

  function getInquiry(id) {
    return data.inquiries.find(inquiry => inquiry.id === id);
  }

  function getUser(id) {
    return data.users.find(user => user.id === id);
  }

  function ownedInquiries(user) {
    return data.inquiries.filter(inquiry => user.role === "teacher" || inquiry.studentId === user.id);
  }

  function unreadCount(user) {
    return data.notifications.filter(notification => notification.userId === user.id && !notification.read).length;
  }

  function statusClass(status) {
    return `status-${String(status).toLowerCase().replace(/\s+/g, "-")}`;
  }

  function statusBadge(status) {
    return `<span class="status ${statusClass(status)}">${escapeHTML(status)}</span>`;
  }

  function pageTitle(route, user) {
    if (route === "new") return "Submit an inquiry";
    if (route === "inquiries") return user.role === "teacher" ? "Manage inquiries" : "My inquiries";
    if (route === "notifications") return "Notifications";
    if (route === "detail") return "Inquiry details";
    return user.role === "teacher" ? "Teacher dashboard" : "Overview";
  }

  function navItem(route, label, iconName, count = null) {
    const active = ui.route === route || (route === "inquiries" && ui.route === "detail");
    return `<a class="nav-link${active ? " active" : ""}" href="#${route}" data-action="navigate" data-route="${route}">${icon(iconName)}<span>${label}</span>${count ? `<span class="nav-count">${count}</span>` : ""}</a>`;
  }

  function renderSidebar(user) {
    const notifications = unreadCount(user);
    return `<aside class="sidebar" aria-label="Main navigation">
      <a class="sidebar-brand" href="#dashboard" data-action="navigate" data-route="dashboard">
        <span class="brand-mark" aria-hidden="true">c</span><span><span class="brand-name">ClassQuery</span><span class="brand-caption">Classroom, connected</span></span>
      </a>
      <div class="workspace-label">Workspace</div>
      <nav class="nav-list">
        ${navItem("dashboard", "Overview", "home")}
        ${navItem("inquiries", user.role === "teacher" ? "All inquiries" : "My inquiries", "inbox")}
        ${user.role === "student" ? navItem("new", "Submit an inquiry", "plus") : ""}
        ${navItem("notifications", "Notifications", "bell", notifications)}
      </nav>
      <div class="sidebar-bottom">
        <div class="class-card"><span class="class-avatar">8B</span><span><strong>Section 8B</strong><span>Academic year 2025–26</span></span></div>
        <div class="sidebar-user">
          <span class="avatar">${escapeHTML(initials(user.name))}</span>
          <span class="user-copy"><strong>${escapeHTML(user.name)}</strong><span>${user.role === "teacher" ? "Class teacher" : "Student"}</span></span>
          <button class="signout-button" type="button" aria-label="Sign out" title="Sign out" data-action="signout">${icon("logout")}</button>
        </div>
      </div>
    </aside>`;
  }

  function renderShell(content, user) {
    const title = pageTitle(ui.route, user);
    return `<div class="app-shell${ui.mobileMenuOpen ? " sidebar-open" : ""}">
      ${renderSidebar(user)}
      <button class="mobile-scrim" data-action="close-menu" aria-label="Close navigation"></button>
      <div class="main-column">
        <header class="topbar">
          <div style="display:flex;align-items:center">
            <button class="icon-button mobile-menu" type="button" data-action="toggle-menu" aria-label="Open navigation">${icon("menu")}</button>
            <div class="breadcrumb">Section 8B <span aria-hidden="true">/</span> <strong>${escapeHTML(title)}</strong></div>
          </div>
          <div class="topbar-right">
            <button class="icon-button" type="button" data-action="navigate" data-route="notifications" aria-label="Open notifications" title="Notifications">${icon("bell")}</button>
            <span class="topbar-user"><span class="avatar">${escapeHTML(initials(user.name))}</span><span class="topbar-name">${escapeHTML(user.name)}</span></span>
          </div>
        </header>
        <main class="main-content">${content}</main>
        <footer class="app-footer">ClassQuery is a frontend demo. Data is saved only in this browser.</footer>
      </div>
    </div>`;
  }

  function statCard(label, value, iconName, footnote) {
    return `<article class="card stat-card"><div class="stat-top"><span class="stat-label">${label}</span><span class="stat-icon">${icon(iconName)}</span></div><div class="stat-value">${value}</div><div class="stat-footnote">${footnote}</div></article>`;
  }

  function inquiryRows(inquiries, user, limit = 0) {
    const rows = limit ? inquiries.slice(0, limit) : inquiries;
    if (!rows.length) return `<tr><td colspan="${user.role === "teacher" ? 6 : 5}"><div class="empty-state"><strong>No inquiries yet</strong>New questions will show up here.</div></td></tr>`;
    return rows.map(inquiry => {
      const student = getUser(inquiry.studentId);
      return `<tr>
        ${user.role === "teacher" ? `<td><span class="student-cell"><span class="mini-avatar">${escapeHTML(initials(student?.name || "Student"))}</span>${escapeHTML(student?.name || "Student")}</span></td>` : ""}
        <td class="subject-cell" title="${escapeHTML(inquiry.subject)}">${escapeHTML(inquiry.subject)}</td>
        <td class="category-cell">${escapeHTML(inquiry.category)}</td>
        <td>${formatDate(inquiry.createdAt, { month: "short", day: "numeric" })}</td>
        <td>${statusBadge(inquiry.status)}</td>
        <td><button class="table-action" type="button" data-action="open-inquiry" data-id="${escapeHTML(inquiry.id)}">View</button></td>
      </tr>`;
    }).join("");
  }

  function renderRecentTable(inquiries, user) {
    return `<section class="card table-card">
      <div class="table-card-head"><div><h2 class="section-title">Recent inquiries</h2><p class="section-subtitle">${user.role === "teacher" ? "Latest questions from your students" : "A quick look at your recent questions"}</p></div><button class="button button-quiet button-small" type="button" data-action="navigate" data-route="inquiries">View all ${icon("arrow")}</button></div>
      <div class="table-wrap"><table class="data-table"><thead><tr>${user.role === "teacher" ? "<th>Student</th>" : ""}<th>Subject</th><th>Category</th><th>Submitted</th><th>Status</th><th></th></tr></thead><tbody>${inquiryRows(inquiries, user, 5)}</tbody></table></div>
    </section>`;
  }

  function activityItems(notifications, emptyMessage) {
    if (!notifications.length) return `<div class="empty-state"><strong>All caught up</strong>${escapeHTML(emptyMessage)}</div>`;
    return `<div class="activity-list">${notifications.slice(0, 4).map(notification => `<div class="activity-item">
      <span class="activity-dot">${icon(notification.title.toLowerCase().includes("reply") || notification.title.toLowerCase().includes("answer") ? "message" : "bell")}</span>
      <span class="activity-content"><strong>${escapeHTML(notification.title)}</strong><p>${escapeHTML(notification.message)}</p><p>${timeAgo(notification.createdAt)}</p></span>
      ${notification.read ? "" : '<span class="activity-unread" aria-label="Unread"></span>'}
    </div>`).join("")}</div>`;
  }

  function renderDashboard(user) {
    const inquiries = ownedInquiries(user).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const pending = inquiries.filter(item => item.status === "Pending").length;
    const progress = inquiries.filter(item => item.status === "In Progress").length;
    const answered = inquiries.filter(item => item.status === "Answered").length;
    const notices = data.notifications.filter(item => item.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const heading = user.role === "teacher" ? "Good morning, Ms. Lee" : `Welcome back, ${user.name.split(" ")[0]}`;
    const subtitle = user.role === "teacher" ? "Here’s what’s happening in your classroom today." : "Here’s a little snapshot of your classroom conversations.";
    const stats = user.role === "teacher"
      ? `${statCard("Total inquiries", inquiries.length, "inbox", "Across Section 8B")}${statCard("Pending", pending, "clock", "Waiting for a response")}${statCard("In progress", progress, "message", "Currently being reviewed")}${statCard("Answered", answered, "check", "Responses sent")}`
      : `${statCard("Total inquiries", inquiries.length, "inbox", "Questions you’ve submitted")}${statCard("Pending", pending, "clock", "Waiting for a response")}${statCard("In progress", progress, "message", "Your teacher is reviewing")}${statCard("Answered", answered, "check", "Questions resolved")}`;
    const primaryAction = user.role === "teacher"
      ? `<button class="button button-primary" type="button" data-action="navigate" data-route="inquiries">${icon("inbox")} Review inquiries</button>`
      : `<button class="button button-primary" type="button" data-action="navigate" data-route="new">${icon("plus")} New inquiry</button>`;
    return `<div class="page-heading"><div><span class="eyebrow">${formatDate(new Date().toISOString(), { weekday: "long", month: "long", day: "numeric" })}</span><h1>${escapeHTML(heading)}</h1><p>${subtitle}</p></div><div class="page-actions">${primaryAction}</div></div>
      <div class="stats-grid">${stats}</div>
      <div class="dashboard-grid">${renderRecentTable(inquiries, user)}
        <section class="card activity-card"><div class="section-header"><div><h2 class="section-title">Recent activity</h2><p class="section-subtitle">A few updates for you</p></div><button class="table-action" type="button" data-action="navigate" data-route="notifications">See all</button></div>
        ${activityItems(notices, "No new activity to show right now.")}</section>
      </div>`;
  }

  function renderInquiryList(user) {
    let inquiries = ownedInquiries(user);
    const query = ui.query.trim().toLowerCase();
    if (query) inquiries = inquiries.filter(item => {
      const student = getUser(item.studentId);
      return [item.subject, item.category, item.id, item.message, student?.name || ""].some(value => value.toLowerCase().includes(query));
    });
    if (ui.statusFilter !== "All statuses") inquiries = inquiries.filter(item => item.status === ui.statusFilter);
    if (ui.sort === "oldest") inquiries.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    else if (ui.sort === "subject") inquiries.sort((a, b) => a.subject.localeCompare(b.subject));
    else inquiries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const description = user.role === "teacher" ? "Review questions from students and keep each conversation moving." : "Every question you’ve shared with your teacher, all in one place.";
    const headerAction = user.role === "student" ? `<button class="button button-primary" type="button" data-action="navigate" data-route="new">${icon("plus")} New inquiry</button>` : "";
    return `<div class="page-heading"><div><span class="eyebrow">${user.role === "teacher" ? "Section 8B" : `${ownedInquiries(user).length} total`}</span><h1>${user.role === "teacher" ? "Manage inquiries" : "My inquiries"}</h1><p>${description}</p></div><div class="page-actions">${headerAction}</div></div>
      <section class="card">
        <div class="table-card-head"><div><h2 class="section-title">All inquiries</h2><p class="section-subtitle">${inquiries.length} ${inquiries.length === 1 ? "result" : "results"}</p></div></div>
        <div class="table-toolbar">
          <label class="search-wrap">${icon("search")}<input class="input search-input" type="search" placeholder="${user.role === "teacher" ? "Search by student or subject" : "Search your inquiries"}" value="${escapeHTML(ui.query)}" data-input="query" aria-label="Search inquiries"></label>
          <select class="select toolbar-select" data-change="status-filter" aria-label="Filter by status"><option>All statuses</option>${STATUSES.map(status => `<option${ui.statusFilter === status ? " selected" : ""}>${status}</option>`).join("")}</select>
          <select class="select toolbar-select" data-change="sort" aria-label="Sort inquiries"><option value="newest"${ui.sort === "newest" ? " selected" : ""}>Newest first</option><option value="oldest"${ui.sort === "oldest" ? " selected" : ""}>Oldest first</option><option value="subject"${ui.sort === "subject" ? " selected" : ""}>Subject A–Z</option></select>
        </div>
        <div class="inquiry-list">${inquiries.length ? inquiries.map(inquiry => {
          const student = getUser(inquiry.studentId);
          return `<article class="card inquiry-row">
            <div class="inquiry-main"><strong>${escapeHTML(inquiry.subject)}</strong><span>${user.role === "teacher" ? `${escapeHTML(student?.name || "Student")} · ` : ""}${escapeHTML(inquiry.id)}</span></div>
            <div class="inquiry-meta inquiry-category">${escapeHTML(inquiry.category)}</div>
            <div class="inquiry-meta inquiry-submitted">${formatDate(inquiry.createdAt, { month: "short", day: "numeric", year: "numeric" })}</div>
            ${statusBadge(inquiry.status)}
            <button class="button button-secondary button-small" type="button" data-action="open-inquiry" data-id="${escapeHTML(inquiry.id)}">View details</button>
          </article>`;
        }).join("") : `<div class="empty-state"><strong>No matching inquiries</strong>Try changing your search or filters.</div>`}</div>
      </section>`;
  }

  function renderNewInquiry() {
    return `<div class="page-heading"><div><span class="eyebrow">We’re here to help</span><h1>Submit an inquiry</h1><p>Share what’s on your mind. Your teacher will follow up as soon as they can.</p></div></div>
      <section class="card form-card">
        <form id="inquiry-form" novalidate>
          <div class="form-field"><label for="inquiry-category">Category <span aria-hidden="true">*</span></label><select class="select" id="inquiry-category" name="category" required><option value="">Choose a category</option>${CATEGORIES.map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("")}</select></div>
          <div class="form-field"><label for="inquiry-subject">Subject <span aria-hidden="true">*</span></label><input class="input" id="inquiry-subject" name="subject" maxlength="120" placeholder="A short summary of your question" required><span class="form-helper">Keep it clear and specific — 120 characters max.</span></div>
          <div class="form-field"><label for="inquiry-message">Message <span aria-hidden="true">*</span></label><textarea class="textarea" id="inquiry-message" name="message" maxlength="2000" placeholder="Add a little more detail so your teacher can help..." required></textarea><span class="form-helper">Please don’t include passwords or private account details.</span></div>
          <div id="inquiry-error" class="form-error" role="alert"></div>
          <div class="page-actions"><button class="button button-secondary" type="button" data-action="navigate" data-route="inquiries">Cancel</button><button class="button button-primary" type="submit">${icon("send")} Submit inquiry</button></div>
        </form>
      </section>`;
  }

  function renderDetail(user) {
    const inquiry = getInquiry(ui.detailId);
    if (!inquiry || (user.role === "student" && inquiry.studentId !== user.id)) {
      ui.route = "inquiries";
      ui.detailId = "";
      return renderInquiryList(user);
    }
    const student = getUser(inquiry.studentId);
    const owner = user.role === "teacher";
    const teacher = getUser("teacher-lee");
    const responseForm = owner ? `<form class="response-form" id="response-form" data-id="${escapeHTML(inquiry.id)}">
      <div class="form-field"><label for="teacher-response">Teacher response</label><textarea class="textarea" id="teacher-response" name="response" maxlength="2000" placeholder="Write a helpful response...">${escapeHTML(inquiry.response || "")}</textarea><span class="form-helper">Your response is shared with ${escapeHTML(student?.name || "the student")}.</span></div>
      <div class="form-field"><label for="inquiry-status">Update status</label><select class="select" id="inquiry-status" name="status">${STATUSES.map(status => `<option${status === inquiry.status ? " selected" : ""}>${status}</option>`).join("")}</select></div>
      <div id="response-error" class="form-error" role="alert"></div>
      <button class="button button-primary" type="submit">${icon("send")} Save updates</button>
    </form>` : "";
    return `<div class="page-heading"><div><button class="button button-quiet button-small" type="button" data-action="navigate" data-route="inquiries">${icon("back")} Back to ${owner ? "inquiries" : "my inquiries"}</button></div></div>
      <div class="detail-layout">
        <article class="card detail-card">
          <span class="eyebrow">Inquiry ${escapeHTML(inquiry.id)}</span><h1 class="detail-title">${escapeHTML(inquiry.subject)}</h1>
          <div class="detail-meta">${statusBadge(inquiry.status)}<span>${escapeHTML(inquiry.category)}</span><span>${formatDate(inquiry.createdAt)}</span></div>
          <div class="detail-divider"></div>
          <div class="message-block"><div class="message-label"><span class="avatar">${escapeHTML(initials(student?.name || "Student"))}</span>${escapeHTML(student?.name || "Student")}<span class="muted small">· Student</span></div><div class="message-body">${escapeHTML(inquiry.message)}</div></div>
          ${inquiry.response ? `<div class="message-block"><div class="message-label"><span class="avatar">${escapeHTML(initials(teacher?.name || "Teacher"))}</span>${escapeHTML(teacher?.name || "Teacher")}<span class="muted small">· ${formatDate(inquiry.responseAt, { month: "short", day: "numeric" })}</span></div><div class="response-box">${escapeHTML(inquiry.response)}</div></div>` : `<div class="response-box muted">${owner ? "No response has been sent yet." : "Your teacher hasn’t replied just yet. You’ll get a notification when they do."}</div>`}
          ${responseForm}
        </article>
        <aside class="detail-side">
          <section class="card detail-side-card"><h2 class="section-title">Inquiry details</h2><div class="detail-info"><span>Submitted</span><strong>${formatDate(inquiry.createdAt)}</strong></div><div class="detail-info"><span>Category</span><strong>${escapeHTML(inquiry.category)}</strong></div><div class="detail-info"><span>Status</span><strong>${escapeHTML(inquiry.status)}</strong></div>${owner ? `<div class="detail-info"><span>From</span><strong>${escapeHTML(student?.name || "Student")}</strong></div>` : ""}</section>
          <section class="card detail-side-card"><h2 class="section-title">Need to add something?</h2><p class="section-subtitle">${owner ? "Use the response box to follow up with this student." : "You can submit a new inquiry any time."}</p>${owner ? "" : `<button class="button button-secondary button-small" style="margin-top:12px" type="button" data-action="navigate" data-route="new">${icon("plus")} New inquiry</button>`}</section>
        </aside>
      </div>`;
  }

  function renderNotifications(user) {
    const notifications = data.notifications.filter(item => item.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return `<div class="page-heading"><div><span class="eyebrow">Stay in the loop</span><h1>Notifications</h1><p>Updates about your classroom conversations.</p></div><div class="page-actions">${notifications.some(item => !item.read) ? `<button class="button button-secondary button-small" type="button" data-action="mark-all-read">Mark all as read</button>` : ""}</div></div>
      <section class="card notification-list">${notifications.length ? notifications.map(notification => `<article class="notification-row${notification.read ? "" : " unread"}" tabindex="0" role="button" data-action="open-notification" data-notification-id="${escapeHTML(notification.id)}" data-id="${escapeHTML(notification.inquiryId)}">
        <span class="notification-icon">${icon(notification.title.toLowerCase().includes("reply") || notification.title.toLowerCase().includes("answer") ? "message" : "bell")}</span>
        <span class="notification-copy"><strong>${escapeHTML(notification.title)}</strong><p>${escapeHTML(notification.message)}</p><time>${timeAgo(notification.createdAt)} · ${formatDate(notification.createdAt, { hour: "numeric", minute: "2-digit" })}</time></span>
        ${notification.read ? "" : '<span class="notification-indicator" aria-label="Unread"></span>'}
      </article>`).join("") : `<div class="empty-state"><strong>You’re all caught up</strong>New updates will appear here.</div>`}</section>`;
  }

  function renderLogin() {
    return `<main class="login-layout">
      <section class="login-panel">
        <a class="login-brand" href="#" aria-label="ClassQuery home"><span class="brand-mark">c</span>ClassQuery</a>
        <div class="login-form-wrap">
          <span class="eyebrow">Welcome to Section 8B</span><h1>Sign in to your class</h1><p class="login-subtitle">A simple, thoughtful space to ask questions and stay connected with your teacher.</p>
          <form id="login-form" class="login-form" novalidate>
            <div class="form-field"><label for="login-role">Demo role</label><select class="select" id="login-role" name="role"><option value="student">Student</option><option value="teacher">Teacher</option></select></div>
            <div class="form-field"><label for="login-identifier" id="identifier-label">Student email or ID</label><input class="input" id="login-identifier" name="identifier" type="text" autocomplete="username" placeholder="e.g. ava@classquery.demo or 2024001" required></div>
            <div class="form-field"><label for="login-password">Password</label><input class="input" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
            <div class="login-options"><label class="check-label"><input type="checkbox" name="remember"> Remember me</label><button class="text-button" type="button" data-action="forgot-password">Forgot password?</button></div>
            <div id="login-error" class="form-error" role="alert"></div>
            <button class="button button-primary" type="submit">Sign in ${icon("arrow")}</button>
          </form>
          <div class="demo-note"><strong>Demo only</strong> &nbsp;Use password <strong>demo123</strong>. Student IDs: <strong>2024001</strong>, <strong>2024002</strong>, <strong>2024003</strong>. Teacher email: <strong>teacher@classquery.demo</strong>.</div>
        </div>
        <div class="login-footer">© ${new Date().getFullYear()} ClassQuery · Frontend prototype</div>
      </section>
      <aside class="login-aside"><div class="aside-copy"><span class="eyebrow">Better conversations start here</span><h2>Every question deserves a thoughtful answer.</h2><p>Keep classroom questions organized, follow every conversation, and make it easier for everyone to feel heard.</p></div>
        <div class="preview-card"><div class="preview-top"><span>Recent conversations</span><span class="muted">Section 8B</span></div>
          <div class="preview-item"><span class="preview-icon">${icon("book")}</span><span class="preview-copy"><strong>Clarification on history project sources</strong><span>Ava Martinez · Assignments</span></span><span class="preview-pill">Answered</span></div>
          <div class="preview-item"><span class="preview-icon">${icon("calendar")}</span><span class="preview-copy"><strong>Confirming Friday's review session</strong><span>Mia Chen · Class schedule</span></span><span class="status status-pending">Pending</span></div>
        </div>
      </aside>
    </main>`;
  }

  function render() {
    const user = currentUser();
    if (!user) {
      app.innerHTML = renderLogin();
      return;
    }
    let content;
    if (ui.route === "new" && user.role === "student") content = renderNewInquiry();
    else if (ui.route === "inquiries") content = renderInquiryList(user);
    else if (ui.route === "notifications") content = renderNotifications(user);
    else if (ui.route === "detail") content = renderDetail(user);
    else content = renderDashboard(user);
    app.innerHTML = renderShell(content, user);
  }

  function navigate(route) {
    if (!["dashboard", "inquiries", "notifications", "new", "detail"].includes(route)) return;
    ui.route = route;
    ui.mobileMenuOpen = false;
    if (route !== "detail") ui.detailId = "";
    render();
  }

  function addNotification(userId, inquiryId, title, message) {
    data.notifications.unshift({
      id: `N-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId, inquiryId, title, message, createdAt: new Date().toISOString(), read: false
    });
  }

  app.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    if (action === "navigate") {
      event.preventDefault();
      navigate(target.dataset.route);
    } else if (action === "open-inquiry") {
      ui.detailId = target.dataset.id;
      navigate("detail");
    } else if (action === "signout") {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      ui.route = "dashboard";
      ui.query = "";
      render();
    } else if (action === "toggle-menu") {
      ui.mobileMenuOpen = !ui.mobileMenuOpen;
      render();
    } else if (action === "close-menu") {
      ui.mobileMenuOpen = false;
      render();
    } else if (action === "forgot-password") {
      showToast("Password reset isn’t available in this frontend demo.", "error");
    } else if (action === "mark-all-read") {
      const user = currentUser();
      const unreadBefore = data.notifications.map(notification => notification.read);
      data.notifications.forEach(notification => {
        if (notification.userId === user.id) notification.read = true;
      });
      if (!persistData()) {
        data.notifications.forEach((notification, index) => {
          notification.read = unreadBefore[index];
        });
        return;
      }
      render();
      showToast("All notifications marked as read.");
    } else if (action === "open-notification") {
      const notification = data.notifications.find(item => item.id === target.dataset.notificationId);
      if (notification) {
        notification.read = true;
        persistData();
        ui.detailId = target.dataset.id;
        navigate("detail");
      }
    }
  });

  app.addEventListener("input", event => {
    if (event.target.matches('[data-input="query"]')) {
      const selectionStart = event.target.selectionStart;
      ui.query = event.target.value;
      const main = app.querySelector(".main-content");
      if (main) {
        main.innerHTML = renderInquiryList(currentUser());
        const search = main.querySelector('[data-input="query"]');
        if (search) {
          search.focus();
          search.setSelectionRange(selectionStart, selectionStart);
        }
      }
    }
  });

  app.addEventListener("change", event => {
    if (event.target.matches('[data-change="status-filter"]')) {
      ui.statusFilter = event.target.value;
      render();
    } else if (event.target.matches('[data-change="sort"]')) {
      ui.sort = event.target.value;
      render();
    } else if (event.target.id === "login-role") {
      const teacher = event.target.value === "teacher";
      const label = app.querySelector("#identifier-label");
      const identifier = app.querySelector("#login-identifier");
      if (label) label.textContent = teacher ? "Teacher email" : "Student email or ID";
      if (identifier) identifier.placeholder = teacher ? "e.g. teacher@classquery.demo" : "e.g. ava@classquery.demo or 2024001";
    }
  });

  app.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === "login-form") {
      const formData = new FormData(form);
      const role = String(formData.get("role") || "student");
      const identifier = String(formData.get("identifier") || "").trim().toLowerCase();
      const password = String(formData.get("password") || "");
      const error = app.querySelector("#login-error");
      const user = data.users.find(item => item.role === role && (item.email.toLowerCase() === identifier || item.studentId === identifier));
      if (!user || password !== "demo123") {
        error.textContent = "That demo account or password doesn’t match. Please check the details above.";
        error.classList.add("visible");
        return;
      }
      const storage = formData.get("remember") ? localStorage : sessionStorage;
      const otherStorage = storage === localStorage ? sessionStorage : localStorage;
      otherStorage.removeItem(SESSION_KEY);
      storage.setItem(SESSION_KEY, user.id);
      ui.route = "dashboard";
      render();
      showToast(`Welcome, ${user.role === "teacher" ? "Ms. Lee" : user.name.split(" ")[0]}.`);
    } else if (form.id === "inquiry-form") {
      const user = currentUser();
      const formData = new FormData(form);
      const category = String(formData.get("category") || "");
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const error = app.querySelector("#inquiry-error");
      if (!CATEGORIES.includes(category) || subject.length < 4 || subject.length > 120 || message.length < 10 || message.length > 2000) {
        error.textContent = "Choose a category, enter a subject (4–120 characters), and write a message (10–2,000 characters).";
        error.classList.add("visible");
        return;
      }
      const id = `CQ-${Date.now().toString(36).toUpperCase()}`;
      const inquiry = { id, studentId: user.id, category, subject, message, status: "Pending", createdAt: new Date().toISOString(), response: "", responseAt: "" };
      data.inquiries.unshift(inquiry);
      addNotification(user.id, id, "Inquiry submitted", `Your question “${subject}” was submitted.`);
      const teacher = data.users.find(item => item.role === "teacher");
      if (teacher) addNotification(teacher.id, id, "New student inquiry", `${user.name} submitted “${subject}”.`);
      if (!persistData()) {
        data.inquiries.shift();
        data.notifications = data.notifications.filter(item => item.inquiryId !== id);
        return;
      }
      ui.route = "detail";
      ui.detailId = id;
      render();
      showToast("Your inquiry has been submitted.");
    } else if (form.id === "response-form") {
      const user = currentUser();
      const inquiry = getInquiry(form.dataset.id);
      if (!user || user.role !== "teacher" || !inquiry) return;
      const formData = new FormData(form);
      const response = String(formData.get("response") || "").trim();
      const status = String(formData.get("status") || "");
      const error = app.querySelector("#response-error");
      const responseChanged = Boolean(response) && response !== inquiry.response;
      const statusChanged = STATUSES.includes(status) && status !== inquiry.status;
      if (!STATUSES.includes(status)) {
        error.textContent = "Choose a valid inquiry status.";
        error.classList.add("visible");
        return;
      }
      if (!response && !statusChanged) {
        error.textContent = "Write a response or change the inquiry status before saving.";
        error.classList.add("visible");
        return;
      }
      if (response && response.length < 3) {
        error.textContent = "A response should be at least 3 characters long.";
        error.classList.add("visible");
        return;
      }
      const previous = { response: inquiry.response, responseAt: inquiry.responseAt, status: inquiry.status };
      const notificationCount = data.notifications.length;
      if (responseChanged) {
        inquiry.response = response;
        inquiry.responseAt = new Date().toISOString();
        addNotification(inquiry.studentId, inquiry.id, "Your teacher replied", `${user.name} responded to “${inquiry.subject}.”`);
      }
      if (statusChanged) {
        inquiry.status = status;
        addNotification(inquiry.studentId, inquiry.id, "Status updated", `Your inquiry “${inquiry.subject}” is now ${status}.`);
      }
      if (!persistData()) {
        Object.assign(inquiry, previous);
        data.notifications.length = notificationCount;
        return;
      }
      render();
      showToast("Inquiry updates saved.");
    }
  });

  app.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.matches(".notification-row")) event.target.click();
    if (event.key === "Escape" && ui.mobileMenuOpen) {
      ui.mobileMenuOpen = false;
      render();
    }
  });

  render();
})();
