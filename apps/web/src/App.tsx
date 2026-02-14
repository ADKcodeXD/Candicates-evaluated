import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ConsentPage from './pages/ConsentPage'
import JDInputPage from './pages/JDInputPage'
import ResumeUploadPage from './pages/ResumeUploadPage'
import ResultPage from './pages/ResultPage'
import HistoryPage from './pages/HistoryPage'
import CompanyPage from './pages/CompanyPage'
import JobsPage from './pages/JobsPage'
import JobDetailPage from './pages/JobDetailPage'
import { useState } from 'react'

function App() {
  const [hasConsented, setHasConsented] = useState(() => {
    return localStorage.getItem('privacy-consent') === 'true'
  })

  const handleConsent = () => {
    localStorage.setItem('privacy-consent', 'true')
    setHasConsented(true)
  }

  return (
    <Router>
      {!hasConsented ? (
        <Routes>
          <Route path="*" element={<ConsentPage onConsent={handleConsent} />} />
        </Routes>
      ) : (
        <Layout>
          <Routes>
            <Route path="/" element={<JobsPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/job/:id" element={<JobDetailPage />} />
            <Route path="/jd" element={<JDInputPage />} />
            <Route path="/upload/:jdId" element={<ResumeUploadPage />} />
            <Route path="/result/:id" element={<ResultPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/companies" element={<CompanyPage />} />
          </Routes>
        </Layout>
      )}
    </Router>
  )
}

export default App
