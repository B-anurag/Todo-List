import React, { useEffect, useState } from 'react';

const API = 'http://localhost:3000';

function App() {
	const [token, setToken] = useState(localStorage.getItem('token'));
	const [user, setUser] = useState(null);
	const [todos, setTodos] = useState([]);
	const [loading, setLoading] = useState(false);
	const [title, setTitle] = useState('');
	const [authMode, setAuthMode] = useState('login');
	const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });

	useEffect(() => {
		if (token) fetchTodos();
	}, [token]);

	const saveToken = (t) => {
		setToken(t);
		if (t) localStorage.setItem('token', t);
		else localStorage.removeItem('token');
	};

	const request = async (path, opts = {}) => {
		const headers = opts.headers || {};
		headers['Content-Type'] = 'application/json';
		if (token) headers['Authorization'] = `Bearer ${token}`;
		const res = await fetch(`${API}${path}`, { ...opts, headers });
		return res.json().catch(() => ({}));
	};

	const register = async (e) => {
		e.preventDefault();
		setLoading(true);
		const res = await request('/api/auth/register', { method: 'POST', body: JSON.stringify(authForm) });
		setLoading(false);
		if (res.token) {
			saveToken(res.token);
			setUser(res.user);
			fetchTodos();
		} else alert(res.message || 'Register failed');
	};

	const login = async (e) => {
		e.preventDefault();
		setLoading(true);
		const res = await request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: authForm.email, password: authForm.password }) });
		setLoading(false);
		if (res.token) {
			saveToken(res.token);
			setUser(res.user);
			fetchTodos();
		} else alert(res.message || 'Login failed');
	};

	const logout = () => {
		saveToken(null);
		setUser(null);
		setTodos([]);
	};

	const fetchTodos = async () => {
		setLoading(true);
		const res = await request('/api/todos');
		setLoading(false);
		if (res.todos) setTodos(res.todos);
	};

	const addTodo = async (e) => {
		e.preventDefault();
		if (!title.trim()) return;
		setLoading(true);
		const res = await request('/api/todos', { method: 'POST', body: JSON.stringify({ title }) });
		setLoading(false);
		if (res.todo) {
			setTodos((s) => [res.todo, ...s]);
			setTitle('');
		} else alert(res.message || 'Add failed');
	};

	const toggleTodo = async (todo) => {
		const res = await request(`/api/todos/${todo._id}`, { method: 'PATCH', body: JSON.stringify({ completed: !todo.completed }) });
		if (res.todo) setTodos((s) => s.map((t) => (t._id === res.todo._id ? res.todo : t)));
	};

	const removeTodo = async (id) => {
		const res = await request(`/api/todos/${id}`, { method: 'DELETE' });
		if (res.message) setTodos((s) => s.filter((t) => t._id !== id));
	};

	return (
		<div className="min-h-screen bg-gray-50 p-6">
			<div className="max-w-2xl mx-auto bg-white shadow rounded p-6">
				<header className="flex items-center justify-between mb-4">
					<h1 className="text-2xl font-semibold">Todo App</h1>
					{token ? (
						<div className="flex items-center gap-3">
							<span className="text-sm text-gray-600">{user?.email}</span>
							<button onClick={logout} className="px-3 py-1 bg-red-500 text-white rounded">Logout</button>
						</div>
					) : null}
				</header>

				{!token ? (
					<div>
						<div className="flex gap-2 mb-4">
							<button onClick={() => setAuthMode('login')} className={`px-3 py-1 rounded ${authMode === 'login' ? 'bg-indigo-600 text-white' : 'bg-gray-100'}`}>Login</button>
							<button onClick={() => setAuthMode('register')} className={`px-3 py-1 rounded ${authMode === 'register' ? 'bg-indigo-600 text-white' : 'bg-gray-100'}`}>Register</button>
						</div>

						<form onSubmit={authMode === 'login' ? login : register} className="space-y-3 text-left">
							{authMode === 'register' && (
								<div>
									<label className="block text-sm text-gray-700">Name</label>
									<input value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} className="w-full border rounded px-3 py-2" />
								</div>
							)}
							<div>
								<label className="block text-sm text-gray-700">Email</label>
								<input value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="w-full border rounded px-3 py-2" />
							</div>
							<div>
								<label className="block text-sm text-gray-700">Password</label>
								<input type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full border rounded px-3 py-2" />
							</div>
							<div>
								<button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded">{loading ? 'Working...' : authMode === 'login' ? 'Login' : 'Register'}</button>
							</div>
						</form>
					</div>
				) : (
					<div>
						<form onSubmit={addTodo} className="flex gap-2 mb-4">
							<input placeholder="New todo" value={title} onChange={(e) => setTitle(e.target.value)} className="flex-1 border rounded px-3 py-2" />
							<button className="px-4 py-2 bg-green-600 text-white rounded">Add</button>
						</form>

						{loading ? <p className="text-sm text-gray-500">Loading...</p> : null}

						<ul className="space-y-2">
							{todos.length === 0 && <li className="text-sm text-gray-500">No todos yet</li>}
							{todos.map((t) => (
								<li key={t._id} className="flex items-center justify-between border rounded p-3">
									<div className="flex items-center gap-3">
										<input type="checkbox" checked={!!t.completed} onChange={() => toggleTodo(t)} />
										<span className={`${t.completed ? 'line-through text-gray-400' : ''}`}>{t.title}</span>
									</div>
									<div className="flex items-center gap-2">
										<button onClick={() => removeTodo(t._id)} className="text-sm text-red-600">Delete</button>
									</div>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</div>
	);
}

export default App;
