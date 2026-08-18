function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function renderNav() {
  const nav = document.getElementById('navRight');
  nav.innerHTML = '';
  if (!State.user) {
    nav.appendChild(el(`<a onclick="navigate('jobs')">Jobs</a>`));
    nav.appendChild(el(`<button class="secondary" id="loginBtn">Login</button>`));
    nav.appendChild(el(`<button id="registerBtn">Register</button>`));
    nav.querySelector('#loginBtn').onclick = () => navigate('login');
    nav.querySelector('#registerBtn').onclick = () => navigate('register');
    return;
  }
  nav.appendChild(el(`<a onclick="navigate('jobs')">Jobs</a>`));
  if (State.user.role === 'candidate') {
    nav.appendChild(el(`<a onclick="navigate('myApplications')">My Applications</a>`));
  }
  if (State.user.role === 'recruiter') {
    nav.appendChild(el(`<a onclick="navigate('postJob')">Post a Job</a>`));
    nav.appendChild(el(`<a onclick="navigate('myJobs')">My Jobs</a>`));
  }
  if (State.user.role === 'admin') {
    nav.appendChild(el(`<a onclick="navigate('admin')">Admin Dashboard</a>`));
    nav.appendChild(el(`<a onclick="navigate('postJob')">Post a Job</a>`));
    nav.appendChild(el(`<a onclick="navigate('myJobs')">All Jobs</a>`));
  }
  nav.appendChild(el(`<span class="tag">${State.user.role}</span>`));
  const logoutBtn = el(`<button class="secondary">Logout (${State.user.name})</button>`);
  logoutBtn.onclick = logout;
  nav.appendChild(logoutBtn);
}

// ---------------- JOBS LIST / SEARCH ----------------
async function viewJobs(container) {
  container.innerHTML = `
    <h1>Find your next role</h1>
    <div class="card">
      <div class="grid-2">
        <input id="fq" placeholder="Search title, company, keyword..." />
        <input id="floc" placeholder="Location" />
      </div>
      <div class="grid-2">
        <select id="ftype">
          <option value="">All Job Types</option>
          <option>Full-Time</option><option>Part-Time</option>
          <option>Internship</option><option>Contract</option><option>Remote</option>
        </select>
        <input id="fmin" type="number" placeholder="Min salary" />
      </div>
      <button id="searchBtn">Search</button>
    </div>
    <div id="jobList" class="muted">Loading jobs...</div>
  `;
  const doSearch = async () => {
    const q = document.getElementById('fq').value;
    const location = document.getElementById('floc').value;
    const job_type = document.getElementById('ftype').value;
    const min_salary = document.getElementById('fmin').value;
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (location) params.set('location', location);
    if (job_type) params.set('job_type', job_type);
    if (min_salary) params.set('min_salary', min_salary);
    const list = document.getElementById('jobList');
    list.innerHTML = 'Loading...';
    try {
      const jobs = await Api.getJobs('?' + params.toString());
      renderJobList(list, jobs);
    } catch (e) { list.innerHTML = `<div class="error-box">${e.message}</div>`; }
  };
  document.getElementById('searchBtn').onclick = doSearch;
  doSearch();
}

function renderJobList(list, jobs) {
  if (!jobs.length) { list.innerHTML = `<div class="empty">No jobs found. Try different filters.</div>`; return; }
  list.innerHTML = '';
  jobs.forEach(job => {
    const card = el(`
      <div class="card">
        <div class="flex-between">
          <div>
            <h2 style="margin-bottom:2px">${job.title}</h2>
            <div class="muted">${job.company} • ${job.location}</div>
          </div>
          <span class="tag">${job.job_type}</span>
        </div>
        <p>${job.description.slice(0, 160)}${job.description.length > 160 ? '...' : ''}</p>
        <div class="flex-between">
          <span class="muted">${job.min_salary ? '₹' + job.min_salary + ' - ₹' + job.max_salary : 'Salary not disclosed'}</span>
          <a onclick="navigate('jobDetail', ${job.id})">View Details →</a>
        </div>
      </div>
    `);
    list.appendChild(card);
  });
}

// ---------------- JOB DETAIL ----------------
async function viewJobDetail(container, jobId) {
  container.innerHTML = 'Loading...';
  try {
    const job = await Api.getJob(jobId);
    const canApply = State.user && State.user.role === 'candidate';
    container.innerHTML = `
      <a onclick="navigate('jobs')">← Back to jobs</a>
      <div class="card" style="margin-top:12px">
        <div class="flex-between">
          <div>
            <h1 style="margin-bottom:4px">${job.title}</h1>
            <div class="muted">${job.company} • ${job.location} • Posted by ${job.recruiter_name}</div>
          </div>
          <span class="status-badge status-${job.status}">${job.status}</span>
        </div>
        <div style="margin:14px 0">
          <span class="tag">${job.job_type}</span>
          ${job.category ? `<span class="tag">${job.category}</span>` : ''}
          ${job.experience ? `<span class="tag">${job.experience}</span>` : ''}
        </div>
        <p><b>Salary:</b> ${job.min_salary ? '₹' + job.min_salary + ' - ₹' + job.max_salary : 'Not disclosed'}</p>
        <p style="white-space:pre-wrap">${job.description}</p>
        <div id="applyArea"></div>
      </div>
    `;
    const applyArea = document.getElementById('applyArea');
    if (!State.user) {
      applyArea.innerHTML = `<p class="muted">Please <a onclick="navigate('login')">login</a> as a candidate to apply.</p>`;
    } else if (canApply) {
      const btn = el(`<button ${job.status !== 'open' ? 'disabled' : ''}>Apply Now</button>`);
      btn.onclick = () => showApplyForm(applyArea, job);
      applyArea.appendChild(btn);
    } else {
      applyArea.innerHTML = `<p class="muted">Only candidates can apply to jobs.</p>`;
    }
  } catch (e) {
    container.innerHTML = `<div class="error-box">${e.message}</div>`;
  }
}

function showApplyForm(container, job) {
  container.innerHTML = `
    <hr/>
    <h2>Apply to ${job.title}</h2>
    <div id="applyMsg"></div>
    <label>Resume Summary / Key Skills</label>
    <textarea id="resumeText" rows="3" placeholder="Briefly summarize your resume..."></textarea>
    <label>Cover Letter (optional)</label>
    <textarea id="coverLetter" rows="3" placeholder="Why are you a good fit?"></textarea>
    <button id="submitApp">Submit Application</button>
  `;
  document.getElementById('submitApp').onclick = async () => {
    try {
      await Api.applyJob({
        job_id: job.id,
        resume_text: document.getElementById('resumeText').value,
        cover_letter: document.getElementById('coverLetter').value
      });
      document.getElementById('applyMsg').innerHTML = `<div class="success-box">Application submitted successfully!</div>`;
    } catch (e) {
      document.getElementById('applyMsg').innerHTML = `<div class="error-box">${e.message}</div>`;
    }
  };
}

// ---------------- AUTH ----------------
function viewLogin(container) {
  container.innerHTML = `
    <div class="card" style="max-width:420px;margin:40px auto">
      <h1>Login</h1>
      <div id="msg"></div>
      <label>Email</label>
      <input id="email" type="email" />
      <label>Password</label>
      <input id="password" type="password" />
      <button id="loginSubmit" style="width:100%">Login</button>
      <p class="muted" style="margin-top:10px">No account? <a onclick="navigate('register')">Register here</a></p>
      <p class="muted">Admin demo login: admin@jobportal.com / Admin@123</p>
    </div>
  `;
  document.getElementById('loginSubmit').onclick = async () => {
    try {
      const { token, user } = await Api.login({
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
      });
      setUser(user, token);
      navigate('jobs');
    } catch (e) {
      document.getElementById('msg').innerHTML = `<div class="error-box">${e.message}</div>`;
    }
  };
}

function viewRegister(container) {
  container.innerHTML = `
    <div class="card" style="max-width:420px;margin:40px auto">
      <h1>Create Account</h1>
      <div id="msg"></div>
      <label>Full Name</label><input id="name" />
      <label>Email</label><input id="email" type="email" />
      <label>Password</label><input id="password" type="password" />
      <label>I am a...</label>
      <select id="role">
        <option value="candidate">Candidate (job seeker)</option>
        <option value="recruiter">Recruiter (job poster)</option>
      </select>
      <label>Company (recruiters only)</label>
      <input id="company" placeholder="Company name" />
      <button id="regSubmit" style="width:100%">Register</button>
      <p class="muted" style="margin-top:10px">Already have an account? <a onclick="navigate('login')">Login</a></p>
    </div>
  `;
  document.getElementById('regSubmit').onclick = async () => {
    try {
      const { token, user } = await Api.register({
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        role: document.getElementById('role').value,
        company: document.getElementById('company').value
      });
      setUser(user, token);
      navigate('jobs');
    } catch (e) {
      document.getElementById('msg').innerHTML = `<div class="error-box">${e.message}</div>`;
    }
  };
}

// ---------------- POST JOB ----------------
function viewPostJob(container) {
  container.innerHTML = `
    <div class="card" style="max-width:600px;margin:0 auto">
      <h1>Post a New Job</h1>
      <div id="msg"></div>
      <label>Job Title</label><input id="title" />
      <label>Company</label><input id="company" value="${State.user.company || ''}" />
      <div class="grid-2">
        <div><label>Location</label><input id="location" /></div>
        <div><label>Job Type</label>
          <select id="job_type">
            <option>Full-Time</option><option>Part-Time</option>
            <option>Internship</option><option>Contract</option><option>Remote</option>
          </select>
        </div>
      </div>
      <div class="grid-2">
        <div><label>Category</label><input id="category" placeholder="e.g. Engineering" /></div>
        <div><label>Experience</label><input id="experience" placeholder="e.g. 2-4 years" /></div>
      </div>
      <div class="grid-2">
        <div><label>Min Salary</label><input id="min_salary" type="number" /></div>
        <div><label>Max Salary</label><input id="max_salary" type="number" /></div>
      </div>
      <label>Description</label>
      <textarea id="description" rows="5"></textarea>
      <button id="postSubmit">Publish Job</button>
    </div>
  `;
  document.getElementById('postSubmit').onclick = async () => {
    try {
      await Api.createJob({
        title: document.getElementById('title').value,
        company: document.getElementById('company').value,
        location: document.getElementById('location').value,
        job_type: document.getElementById('job_type').value,
        category: document.getElementById('category').value,
        experience: document.getElementById('experience').value,
        min_salary: Number(document.getElementById('min_salary').value) || null,
        max_salary: Number(document.getElementById('max_salary').value) || null,
        description: document.getElementById('description').value,
      });
      document.getElementById('msg').innerHTML = `<div class="success-box">Job posted!</div>`;
      setTimeout(() => navigate('myJobs'), 700);
    } catch (e) {
      document.getElementById('msg').innerHTML = `<div class="error-box">${e.message}</div>`;
    }
  };
}

// ---------------- MY JOBS (recruiter/admin) ----------------
async function viewMyJobs(container) {
  container.innerHTML = `<h1>${State.user.role === 'admin' ? 'All Jobs' : 'My Posted Jobs'}</h1><div id="list">Loading...</div>`;
  const list = document.getElementById('list');
  try {
    const jobs = await Api.myJobs();
    if (!jobs.length) { list.innerHTML = `<div class="empty">No jobs yet. <a onclick="navigate('postJob')">Post one</a>.</div>`; return; }
    list.innerHTML = '';
    jobs.forEach(job => {
      const card = el(`
        <div class="card">
          <div class="flex-between">
            <div>
              <h2 style="margin-bottom:2px">${job.title}</h2>
              <div class="muted">${job.company} • ${job.location}</div>
            </div>
            <span class="status-badge status-${job.status}">${job.status}</span>
          </div>
          <div class="flex-between" style="margin-top:10px">
            <a onclick="navigate('jobApplications', ${job.id})">View Applications</a>
            <div style="display:flex;gap:8px">
              <button class="secondary small toggle-status">Mark ${job.status === 'open' ? 'Closed' : 'Open'}</button>
              <button class="danger small del">Delete</button>
            </div>
          </div>
        </div>
      `);
      card.querySelector('.toggle-status').onclick = async () => {
        await Api.updateJob(job.id, { status: job.status === 'open' ? 'closed' : 'open' });
        viewMyJobs(container);
      };
      card.querySelector('.del').onclick = async () => {
        if (confirm('Delete this job posting?')) { await Api.deleteJob(job.id); viewMyJobs(container); }
      };
      list.appendChild(card);
    });
  } catch (e) { list.innerHTML = `<div class="error-box">${e.message}</div>`; }
}

// ---------------- JOB APPLICATIONS (recruiter/admin) ----------------
async function viewJobApplications(container, jobId) {
  container.innerHTML = `<a onclick="navigate('myJobs')">← Back</a><h1>Applications</h1><div id="list">Loading...</div>`;
  const list = document.getElementById('list');
  try {
    const apps = await Api.jobApplications(jobId);
    if (!apps.length) { list.innerHTML = `<div class="empty">No applications yet.</div>`; return; }
    list.innerHTML = '';
    apps.forEach(app => {
      const card = el(`
        <div class="card">
          <div class="flex-between">
            <div>
              <b>${app.candidate_name}</b> <span class="muted">(${app.candidate_email})</span>
            </div>
            <span class="status-badge status-${app.status}">${app.status}</span>
          </div>
          ${app.resume_text ? `<p><b>Resume Summary:</b> ${app.resume_text}</p>` : ''}
          ${app.cover_letter ? `<p><b>Cover Letter:</b> ${app.cover_letter}</p>` : ''}
          <label>Update Status</label>
          <select class="statusSel">
            <option value="applied" ${app.status === 'applied' ? 'selected' : ''}>Applied</option>
            <option value="shortlisted" ${app.status === 'shortlisted' ? 'selected' : ''}>Shortlisted</option>
            <option value="rejected" ${app.status === 'rejected' ? 'selected' : ''}>Rejected</option>
            <option value="hired" ${app.status === 'hired' ? 'selected' : ''}>Hired</option>
          </select>
        </div>
      `);
      card.querySelector('.statusSel').onchange = async (e) => {
        await Api.updateApplicationStatus(app.id, e.target.value);
      };
      list.appendChild(card);
    });
  } catch (e) { list.innerHTML = `<div class="error-box">${e.message}</div>`; }
}

// ---------------- MY APPLICATIONS (candidate) ----------------
async function viewMyApplications(container) {
  container.innerHTML = `<h1>My Applications</h1><div id="list">Loading...</div>`;
  const list = document.getElementById('list');
  try {
    const apps = await Api.myApplications();
    if (!apps.length) { list.innerHTML = `<div class="empty">You haven't applied to any jobs yet. <a onclick="navigate('jobs')">Browse jobs</a>.</div>`; return; }
    list.innerHTML = '';
    apps.forEach(app => {
      const card = el(`
        <div class="card">
          <div class="flex-between">
            <div>
              <h2 style="margin-bottom:2px">${app.title}</h2>
              <div class="muted">${app.company} • ${app.location} • ${app.job_type}</div>
            </div>
            <span class="status-badge status-${app.status}">${app.status}</span>
          </div>
          <div class="flex-between" style="margin-top:10px">
            <span class="muted">Applied ${new Date(app.applied_at).toLocaleDateString()}</span>
            <button class="secondary small withdraw" ${app.status !== 'applied' ? 'disabled' : ''}>Withdraw</button>
          </div>
        </div>
      `);
      card.querySelector('.withdraw').onclick = async () => {
        if (confirm('Withdraw this application?')) { await Api.withdrawApplication(app.id); viewMyApplications(container); }
      };
      list.appendChild(card);
    });
  } catch (e) { list.innerHTML = `<div class="error-box">${e.message}</div>`; }
}

// ---------------- ADMIN DASHBOARD ----------------
async function viewAdmin(container) {
  container.innerHTML = `<h1>Admin Dashboard</h1><div id="stats" class="stats-grid"></div><h2>User Management</h2><div id="users">Loading...</div>`;
  try {
    const stats = await Api.adminStats();
    const statsEl = document.getElementById('stats');
    const items = [
      ['Total Users', stats.totalUsers], ['Recruiters', stats.totalRecruiters],
      ['Candidates', stats.totalCandidates], ['Total Jobs', stats.totalJobs],
      ['Open Jobs', stats.openJobs], ['Applications', stats.totalApplications], ['Hired', stats.hired]
    ];
    statsEl.innerHTML = items.map(([label, num]) => `
      <div class="stat-box"><div class="stat-num">${num}</div><div class="stat-label">${label}</div></div>
    `).join('');

    const users = await Api.adminUsers();
    const usersDiv = document.getElementById('users');
    usersDiv.innerHTML = '';
    users.forEach(u => {
      const card = el(`
        <div class="card">
          <div class="flex-between">
            <div><b>${u.name}</b> <span class="muted">${u.email}</span>${u.company ? ` • ${u.company}` : ''}</div>
            <div style="display:flex;gap:8px;align-items:center">
              <select class="roleSel">
                <option value="candidate" ${u.role === 'candidate' ? 'selected' : ''}>Candidate</option>
                <option value="recruiter" ${u.role === 'recruiter' ? 'selected' : ''}>Recruiter</option>
                <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
              </select>
              <button class="danger small delUser">Delete</button>
            </div>
          </div>
        </div>
      `);
      card.querySelector('.roleSel').onchange = async (e) => { await Api.adminUpdateRole(u.id, e.target.value); };
      card.querySelector('.delUser').onclick = async () => {
        if (confirm(`Delete user ${u.name}?`)) { await Api.adminDeleteUser(u.id); viewAdmin(container); }
      };
      usersDiv.appendChild(card);
    });
  } catch (e) { container.innerHTML += `<div class="error-box">${e.message}</div>`; }
}
