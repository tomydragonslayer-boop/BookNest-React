import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { FiBell, FiBookOpen, FiShield, FiUpload, FiUser } from 'react-icons/fi'
import ThemeToggle from '../components/common/ThemeToggle'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/library', label: 'My Library' },
  { to: '/upload', label: 'Upload' },
]

const MainLayout = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const isAdmin = user?.role === 'admin'

  return (
    <div className="app-shell">
      <header className="site-header border-bottom sticky-top">
        <nav className="navbar navbar-expand-lg container py-3" aria-label="Primary navigation">
          <NavLink className="navbar-brand fw-bold text-danger" to="/">
            <span className="brand-mark">BookNest</span>
          </NavLink>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#primaryNavbar"
            aria-controls="primaryNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="primaryNavbar">
            <ul className="navbar-nav mx-lg-auto mb-3 mb-lg-0 gap-lg-2">
              {navItems.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink className="nav-link px-lg-3" to={item.to}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
              {isAdmin ? (
                <li className="nav-item">
                  <NavLink className="nav-link px-lg-3" to="/admin">
                    <FiShield className="me-1" aria-hidden="true" />
                    Admin
                  </NavLink>
                </li>
              ) : null}
            </ul>
            <div className="d-flex align-items-center gap-2">
              {isAdmin ? <span className="badge text-bg-light border">Admin</span> : null}
              <ThemeToggle />
              <NavLink className="btn btn-icon-soft rounded-circle" to="/notifications" aria-label="Notifications">
                <FiBell aria-hidden="true" />
              </NavLink>
              <NavLink className="btn btn-outline-secondary rounded-circle" to="/profile" aria-label="Profile">
                <FiUser aria-hidden="true" />
              </NavLink>
              {isAuthenticated ? (
                <button className="btn btn-danger rounded-pill px-4" type="button" onClick={logout}>
                  Logout
                </button>
              ) : (
                <NavLink className="btn btn-danger rounded-pill px-4" to="/login">
                  Login
                </NavLink>
              )}
            </div>
          </div>
        </nav>
      </header>

      <Outlet />

      <footer className="site-footer border-top">
        <div className="container py-4 d-flex flex-column flex-md-row justify-content-between gap-3">
          <div>
            <p className="fw-bold text-danger mb-1">BookNest</p>
            <p className="text-secondary small mb-0">Read, share, review, and discover books.</p>
          </div>
          <div className="d-flex gap-3 small">
            <NavLink className="text-secondary text-decoration-none" to="/explore">
              <FiBookOpen className="me-1" aria-hidden="true" />
              Explore
            </NavLink>
            <NavLink className="text-secondary text-decoration-none" to="/upload">
              <FiUpload className="me-1" aria-hidden="true" />
              Upload
            </NavLink>
          </div>
        </div>
        <hr />
        <div>
          <p className="text-center text-secondary">
              For more information, contact us at{' '}
              <a href="mailto:info@booknest.com">info@booknest.com</a>
          </p>
          <p className="text-center text-secondary small mb-0">
            &copy; {new Date().getFullYear()} BookNest. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default MainLayout
