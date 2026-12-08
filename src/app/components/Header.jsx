import { NavLink, Link } from 'react-router-dom';
import logo from '../../assets/logo.png';

export default function Header() {
  return (
    <header className="navbar" style={{ position: "sticky", top: 0 }} id="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand" aria-label="ED MEDIA PRO home">
          <img src={logo} alt="ED MEDIA PRO logo" className="brand-logo-img" width="36" height="36" />
          <span className="brand-lockup">
            <span className="brand-name">ED MEDIA PRO</span>
            <span className="brand-sub">Quality Our Priority</span>
          </span>
        </Link>
        <button type="button" class="nav-toggle" id="navToggle" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navLinks">
          <i className="fas fa-bars" aria-hidden="true" />
        </button>
        <nav className="nav-links" id="navLinks" aria-label="Primary Navigation">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/services" className="nav-link">Services</NavLink>
          <NavLink to="/work" className="nav-link">Work</NavLink>
          <NavLink to="/about" className="nav-link">About</NavLink>
          <Link to="/contact" className="btn btn-primary nav-cta">Request a Quote</Link>
        </nav>
      </div>
    </header>
  );
}