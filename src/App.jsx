import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Admins from './pages/Admins';
import Settings from './pages/Settings';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Users from './pages/siswa_pendaftar/Users';
import ValidasiBerkas from './pages/validasi_berkas/ValidasiBerkas';
import RaporScore from './pages/rapor/RaporScore';
import InputRapor from './pages/rapor/InputRapor';
import NilaiUjian from './pages/nilai_ujian/NilaiUjian';
import ProsesValidasiBerkas from './pages/validasi_berkas/ProsesValidasiBerkas';
import JadwalKelulusan from './pages/jadwal_kelulusan/JadwalKelulusan';
import TambahJadwal from './pages/jadwal_kelulusan/TambahJadwal';
import JadwalUjian from './pages/jadwal_ujian/JadwalUjian';
import TambahJadwalUjian from './pages/jadwal_ujian/TambahJadwal';
import KuotaJurusan from './pages/kuota_jurusan/KuotaJurusan';
import SeleksiPenerimaan from './pages/seleksi/SeleksiPenerimaan';
import NotFound from './pages/NotFound';

// ProtectedRoute component to handle authentication state
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('tokenAdmin');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// PublicRoute component to redirect authenticated users away from Login
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('tokenAdmin');
  if (token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="/:jurusan" element={<Users />} />
          <Route path="validasi-berkas" element={<ValidasiBerkas />} />
          <Route path="validasi-berkas/proses/:id" element={<ProsesValidasiBerkas />} />
          <Route path="admins" element={<Admins />} />
          <Route path="rapor-score" element={<RaporScore />} />
          <Route path="rapor-score/input/:id" element={<InputRapor />} />
          <Route path="nilai-ujian" element={<NilaiUjian />} />
          <Route path="jadwal-kelulusan" element={<JadwalKelulusan />} />
          <Route path="jadwal-kelulusan/tambah" element={<TambahJadwal />} />
          <Route path="jadwal-ujian" element={<JadwalUjian />} />
          <Route path="jadwal-ujian/tambah" element={<TambahJadwalUjian />} />
          <Route path="kuota-jurusan" element={<KuotaJurusan />} />
          <Route path="seleksi-penerimaan" element={<SeleksiPenerimaan />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
