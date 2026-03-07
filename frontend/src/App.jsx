import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom'
import { ErrorPopupProvider } from './components/ErrorPopupProvider.jsx'
import Home from './pages/Home.jsx'
import Review from './pages/Review.jsx'
import History from './pages/History.jsx'
import Status from './pages/Status.jsx'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <ErrorPopupProvider>
        <nav className="navbar">
          <div className="navbar-inner">
            <Link to="/" className="nav-brand">
              <span className="nav-brand-dot" aria-hidden="true" />
              PixelSnitch
            </Link>

            <div className="nav-links">
              <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                Home
              </NavLink>
              <NavLink to="/history" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                History
              </NavLink>
              <NavLink to="/status" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                Status
              </NavLink>
            </div>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/review/:id" element={<Review />} />
            <Route path="/history" element={<History />} />
            <Route path="/status" element={<Status />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <div className="footer-inner">
            <div className="footer-brand-wrap">
              <p className="footer-brand">PixelSnitch</p>
              <p className="footer-tagline">Objective UX feedback for fast shipping teams.</p>
            </div>

            <div className="footer-links">
              <Link to="/" className="footer-link">Home</Link>
              <Link to="/history" className="footer-link">History</Link>
              <Link to="/status" className="footer-link">Status</Link>
            </div>
          </div>

          <p className="footer-copy">© {new Date().getFullYear()} PixelSnitch. Built for better product decisions.</p>
        </footer>
      </ErrorPopupProvider>
    </BrowserRouter>
  )
}
