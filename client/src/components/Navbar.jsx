import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          🐄 DngarHub
        </Link>

        <div className="nav-menu">
          {isAuthenticated ? (
            <>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/browse" className="nav-link">Browse Animals</Link>
              <Link to="/products" className="nav-link">Feed & Accessories</Link>
              
              {user?.role === 'seller' && (
                <Link to="/sell" className="nav-link">List Animal</Link>
              )}
              
              {user?.role === 'vendor' && (
                <Link to="/vendor" className="nav-link">My Products</Link>
              )}
              
              {user?.role === 'admin' && (
                <Link to="/admin" className="nav-link">Admin Panel</Link>
              )}

              <div className="nav-user">
                <span className="user-name">👋 {user?.name}</span>
                <span className="user-role">{user?.role}</span>
              </div>
              
              <button onClick={handleLogout} className="nav-button logout-button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/browse" className="nav-link">Browse</Link>
              <Link to="/login" className="nav-button">Login</Link>
              <Link to="/signup" className="nav-button primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
