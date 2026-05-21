import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';

import Home from './pages/Home';
import Introduction from './pages/Introduction';
import PastorArchive from './pages/PastorArchive';
import SermonArchive from './pages/SermonArchive';
import SermonDetail from './pages/SermonDetail';

import Ministry from './pages/Ministry';
import Academy from './pages/Academy';
import CalebLibrary2 from './pages/CalebLibrary2';
import CalebFlix from './pages/CalebFlix';
import CalebAI from './pages/CalebAI';
import SupportContact from './pages/SupportContact';

import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import SermonManager from './pages/admin/SermonManager';
import LibraryManager from './pages/admin/LibraryManager';
import UserManager from './pages/admin/UserManager';

import MyPageLayout from './pages/MyPage/MyPageLayout';
import MyPageOverview from './pages/MyPage/Overview';
import MyPageHistory from './pages/MyPage/History';

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Navigation />
    <main style={{ flex: 1 }}>
      {children}
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes with Standard Layout */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/login" element={<Layout><Login /></Layout>} />
          <Route path="/signup" element={<Layout><Signup /></Layout>} />

          <Route path="/introduction" element={<Layout><Introduction /></Layout>} />
          <Route path="/pastor-archive" element={<Layout><PastorArchive /></Layout>} />
          <Route path="/sermon-archive" element={<Layout><SermonArchive /></Layout>} />
          <Route path="/sermon-archive/:id" element={<Layout><SermonDetail /></Layout>} />


          <Route path="/ministry" element={<Layout><Ministry /></Layout>} />
          <Route path="/academy" element={<Layout><Academy /></Layout>} />
          <Route path="/library" element={<Navigate to="/library-2" replace />} />
          <Route path="/library-2" element={<Layout><CalebLibrary2 /></Layout>} />
          <Route path="/caleb-flix" element={<Layout><CalebFlix /></Layout>} />
          <Route path="/caleb-ai" element={<Layout><CalebAI /></Layout>} />
          <Route path="/support-contact" element={<Layout><SupportContact /></Layout>} />

          {/* Public Sermon Routes */}
          <Route path="/sermon/caleb-library" element={<Navigate to="/library-2" replace />} />
          <Route path="/sermon/caleb-library-2" element={<Layout><CalebLibrary2 /></Layout>} />
          <Route path="/sermon/archive" element={<Layout><PastorArchive /></Layout>} />


          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="sermons" element={<SermonManager />} />
            <Route path="library" element={<LibraryManager />} />
            <Route path="users" element={<UserManager />} />
          </Route>

          {/* My Page Routes */}
          <Route path="/mypage" element={<Layout><MyPageLayout /></Layout>}>
            <Route index element={<MyPageOverview />} />
            <Route path="history" element={<MyPageHistory />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
