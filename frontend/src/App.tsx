import { BrowserRouter, Routes, Route } from 'react-router'
import Header from './components/Header'
import Research from './pages/Research'
import Library from './pages/Library'

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/research" element={<Research />} />
        <Route path="/library" element={<Library />} />
      </Routes>
    </BrowserRouter>
  )
}
