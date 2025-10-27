import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { Link, useNavigate } from 'react-router-dom';

export default function Tickets() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [attachment, setAttachment] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { if (token) load(); }, [token]);

  async function load() {
    try {
      const res = await api.listTickets(token);
      setTickets(res.data ?? res);
    } catch (err) { setError(err.message); }
  }

  async function createTicket(e) {
    e.preventDefault();
    setError('');
    if (!subject || !description) { setError('Subject and description required'); return; }
    try {
      await api.createTicket(token, { subject, description, category, priority, attachment });
      setSubject(''); setDescription(''); setCategory(''); setPriority('medium'); setAttachment(null);
      await load();
    } catch (err) { setError(err.message); }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Tickets</h2>
        <div className="d-flex align-items-center gap-2">
          <span className="text-muted">{user?.name} ({user?.role})</span>
          <button onClick={handleLogout} className="btn btn-outline-secondary btn-sm">Logout</button>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-header"><strong>Create Ticket</strong></div>
            <div className="card-body">
              <form onSubmit={createTicket}>
                <div className="mb-3">
                  <label className="form-label">Subject</label>
                  <input className="form-control" placeholder="Short summary" value={subject} onChange={e=>setSubject(e.target.value)} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" placeholder="Describe the issue" rows={4} value={description} onChange={e=>setDescription(e.target.value)} />
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Category</label>
                      <input className="form-control" placeholder="e.g., Billing" value={category} onChange={e=>setCategory(e.target.value)} />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Priority</label>
                      <select className="form-select" value={priority} onChange={e=>setPriority(e.target.value)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Attachment</label>
                  <input className="form-control" type="file" onChange={e=>setAttachment(e.target.files[0])} />
                </div>
                <button type="submit" className="btn btn-primary">Create Ticket</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm">
            <div className="card-header"><strong>My Tickets</strong></div>
            <ul className="list-group list-group-flush">
              {tickets.map(t => (
                <li key={t.id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <strong><Link className="text-decoration-none" to={`/tickets/${t.id}`}>{t.subject}</Link></strong>
                    <div className="small text-muted">{t.category || 'General'}</div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge text-bg-secondary">{t.status}</span>
                    <span className="badge text-bg-info">{t.priority}</span>
                  </div>
                </li>
              ))}
              {tickets.length === 0 && (
                <li className="list-group-item text-muted">No tickets yet.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}