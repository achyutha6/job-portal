const State = {
  route: 'jobs',
  routeParam: null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),
};

function setUser(user, token) {
  State.user = user;
  if (user && token) {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
}

function navigate(route, param = null) {
  State.route = route;
  State.routeParam = param;
  render();
}

function logout() {
  setUser(null, null);
  navigate('jobs');
}
