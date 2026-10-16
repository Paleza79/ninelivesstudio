import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import App from './App.jsx'
import AvailabilityPage from './pages/AvailabilityPage.jsx'
import BookingPage from './pages/BookingPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import { applyPageMetadata, marketingPaths } from './seo.js'
import './index.css'

function PageMetadata() {
  const { pathname } = useLocation()
  useEffect(() => { applyPageMetadata(pathname) }, [pathname])
  return null
}
const content = <React.StrictMode><BrowserRouter>
  <PageMetadata />
  <Routes>
    {marketingPaths.map(path => <Route key={path} path={path} element={<App pathname={path} />} />)}
    <Route path="/availability" element={<AvailabilityPage />} />
    <Route path="/book" element={<BookingPage />} />
    <Route path="/admin" element={<AdminPage />} />
    <Route path="*" element={<main style={{padding:48}}><h1>Page not found</h1><a href="/">Return to Nine Lives Studio</a></main>} />
  </Routes>
</BrowserRouter></React.StrictMode>
const root = document.getElementById('root')
// Marketing pages already contain the same React markup generated at build time.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, content)
else ReactDOM.createRoot(root).render(content)
