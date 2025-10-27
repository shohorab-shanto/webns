import { useAuth } from './AuthContext';
import { Link } from 'react-router-dom';

function App() {
  const { user } = useAuth();

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-light mb-4">
        <div className="container">
          <Link className="navbar-brand" to="/">Support Portal</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              {!user && (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/register">Register</Link></li>
                </>
              )}
              {user && (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/tickets">Tickets</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-xl-7">
            <h1 className="mb-3">Welcome</h1>
            <p className="text-muted">Use the navigation to get started.</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default App
