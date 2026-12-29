import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import './style.css';

function AuthForm({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const data = await api(`/auth/${signup ? 'signup' : 'login'}`, { method: 'POST', body });
      sessionStorage.setItem('token', data.token);
      onLogin(data.user);
    } catch (err) { setError(err.message); }
  }
  return (
    <form className="stack" onSubmit={submit}>
      <h2>{signup ? 'Create your account' : 'Log in'}</h2>
      {signup && <label>Name<input name="name" required minLength={2} /></label>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required minLength={signup ? 8 : 1} maxLength={72} /></label>
      {error && <p role="alert">{error}</p>}
      <button>{signup ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setSignup(!signup)}>
        {signup ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  );
}

function Dashboard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const run = async (fn) => {
    try { setError(''); await fn(); setTasks(await api('/tasks')); }
    catch (err) { setError(err.message); }
  };
  useEffect(() => {
    run(async () => { if (user.role === 'admin') setUsers(await api('/admin/users')); });
  }, []);
  function add(e) {
    e.preventDefault();
    const form = e.target;
    run(async () => {
      await api('/tasks', { method: 'POST', body: { title: form.title.value } });
      form.reset();
    });
  }
  return (
    <>
      <form className="row" onSubmit={add}>
        <input name="title" aria-label="New task" placeholder="What needs doing?" required maxLength={120} />
        <button>Add task</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <label className={t.done ? 'done' : ''}>
              <input type="checkbox" checked={!!t.done}
                onChange={() => run(() => api(`/tasks/${t.id}`, { method: 'PATCH', body: { done: !t.done } }))} />
              {t.title}
            </label>
            <button className="link" onClick={() => run(() => api(`/tasks/${t.id}`, { method: 'DELETE' }))}>Delete</button>
          </li>
        ))}
      </ul>
      {!tasks.length && <p>No tasks yet. Add your first one above.</p>}
      {user.role === 'admin' && (
        <section>
          <h2>All users</h2>
          <ul>{users.map((u) => <li key={u.id}><span>{u.name}, {u.email}</span><b>{u.role}</b></li>)}</ul>
        </section>
      )}
    </>
  );
}

function App() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (sessionStorage.getItem('token')) {
      api('/auth/me').then((d) => setUser(d.user)).catch(() => sessionStorage.clear());
    }
  }, []);
  const logout = () => { sessionStorage.clear(); setUser(null); };
  return (
    <main>
      <header>
        <h1>TaskDesk</h1>
        {user && <span>{user.name} <button className="link" onClick={logout}>Log out</button></span>}
      </header>
      {user ? <Dashboard user={user} /> : <AuthForm onLogin={setUser} />}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
