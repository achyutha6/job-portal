function render() {
  renderNav();
  const app = document.getElementById('app');
  const route = State.route;

  // Route guards
  const protectedRoutes = {
    postJob: ['recruiter', 'admin'],
    myJobs: ['recruiter', 'admin'],
    jobApplications: ['recruiter', 'admin'],
    myApplications: ['candidate'],
    admin: ['admin'],
  };
  if (protectedRoutes[route]) {
    if (!State.user || !protectedRoutes[route].includes(State.user.role)) {
      app.innerHTML = `<div class="error-box">Please login with the correct role to view this page.</div>`;
      return;
    }
  }

  switch (route) {
    case 'jobs': return viewJobs(app);
    case 'jobDetail': return viewJobDetail(app, State.routeParam);
    case 'login': return viewLogin(app);
    case 'register': return viewRegister(app);
    case 'postJob': return viewPostJob(app);
    case 'myJobs': return viewMyJobs(app);
    case 'jobApplications': return viewJobApplications(app, State.routeParam);
    case 'myApplications': return viewMyApplications(app);
    case 'admin': return viewAdmin(app);
    default: return viewJobs(app);
  }
}

render();
