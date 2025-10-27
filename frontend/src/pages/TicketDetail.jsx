import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [commentBody, setCommentBody] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [status, setStatus] = useState('open');
  const [error, setError] = useState('');

  async function loadAll() {
    try {
      const t = await api.showTicket(token, id);
      setTicket(t); setStatus(t.status);
      const c = await api.listComments(token, id);
      setComments(c.data ?? c);
      const m = await api.listMessages(token, id);
      setMessages(m.data ?? m);
    } catch (err) { setError(err.message); }
  }

  useEffect(() => { if (token) { loadAll(); const i = setInterval(loadAll, 3000); return ()=>clearInterval(i); } }, [token]);

  async function addComment(e) {
    e.preventDefault(); setError('');
    if (!commentBody) return;
    try { await api.addComment(token, id, { body: commentBody }); setCommentBody(''); await loadAll(); } catch (err) { setError(err.message); }
  }

  async function addMessage(e) {
    e.preventDefault(); setError('');
    if (!messageBody) return;
    try { await api.addMessage(token, id, { body: messageBody }); setMessageBody(''); await loadAll(); } catch (err) { setError(err.message); }
  }

  async function updateStatus(e) {
    e.preventDefault(); setError('');
    if (!user || user.role !== 'admin') { setError('Only admins can update status'); return; }
    try { await api.updateTicket(token, id, { status }); await loadAll(); } catch (err) { setError(err.message); }
  }

  function attachmentUrl(att) {
    if (!att) return null;
    if (/^https?:\/+/.test(att)) return att;
    const base = import.meta.env.VITE_API_BASE?.replace('/api', '') || '';
    return `${base}/storage/${att}`;
  }

  if (!ticket) return <div className="container py-4">Loading…</div>;

  return (
    <div className="container py-4">
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/tickets')}>Back</button>
                <strong className="ms-1">{ticket.subject}</strong>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-secondary">{ticket.status}</span>
                <span className="badge text-bg-info">{ticket.priority}</span>
              </div>
            </div>
            <div className="card-body">
              <p className="mb-2">{ticket.description}</p>
              <div className="small text-muted mb-3">Category: {ticket.category || 'General'}</div>
              {ticket.attachment && (
                <a className="btn btn-outline-secondary btn-sm" href={attachmentUrl(ticket.attachment)} target="_blank" rel="noreferrer">
                  View Attachment
                </a>
              )}

              {user?.role === 'admin' && (
              <form onSubmit={updateStatus} className="mt-3">
                <div className="row g-2 align-items-end">
                  <div className="col-sm-6 col-md-4">
                    <label className="form-label">Update Status</label>
                    <select className="form-select" value={status} onChange={e=>setStatus(e.target.value)}>
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div className="col-auto">
                    <button type="submit" className="btn btn-primary">Update</button>
                  </div>
                </div>
              </form>
              )}
            </div>
          </div>

          <div className="card shadow-sm mt-4">
            <div className="card-header"><strong>Comments</strong></div>
            <ul className="list-group list-group-flush">
              {comments.map(c => (
                <li key={c.id} className="list-group-item">
                  <strong>{c.user?.name}:</strong> {c.body}
                </li>
              ))}
              {comments.length === 0 && (
                <li className="list-group-item text-muted">No comments yet.</li>
              )}
            </ul>
            <div className="card-body">
              <form onSubmit={addComment} className="d-flex gap-2">
                <input className="form-control" placeholder="Add a comment" value={commentBody} onChange={e=>setCommentBody(e.target.value)} />
                <button type="submit" className="btn btn-outline-primary">Comment</button>
              </form>
            </div>
          </div>

          <div className="card shadow-sm mt-4">
            <div className="card-header"><strong>Chat</strong></div>
            <ul className="list-group list-group-flush">
              {messages.map(m => (
                <li key={m.id} className="list-group-item">
                  <strong>{m.user?.name}:</strong> {m.body}
                </li>
              ))}
              {messages.length === 0 && (
                <li className="list-group-item text-muted">No messages yet.</li>
              )}
            </ul>
            <div className="card-body">
              <form onSubmit={addMessage} className="d-flex gap-2">
                <input className="form-control" placeholder="Type a message" value={messageBody} onChange={e=>setMessageBody(e.target.value)} />
                <button type="submit" className="btn btn-primary">Send</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="card shadow-sm">
            <div className="card-header"><strong>Ticket Info</strong></div>
            <div className="card-body">
              <div className="mb-2"><span className="text-muted">Ticket ID:</span> #{ticket.id}</div>
              <div className="mb-2"><span className="text-muted">Priority:</span> {ticket.priority}</div>
              <div className="mb-2"><span className="text-muted">Status:</span> {ticket.status}</div>
              <div className="mb-2"><span className="text-muted">Category:</span> {ticket.category || 'General'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}