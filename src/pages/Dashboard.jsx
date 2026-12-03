import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Clock,
  FileWarning,
  XCircle,
  Award,
  UserX,
  RefreshCw,
  AlertCircle,
  BarChart3,
  FileCheck,
  FileClock,
  Eye,
  GraduationCap,
} from 'lucide-react';

function getJurusanBadgeClass(jurusan) {
  switch ((jurusan || '').toUpperCase()) {
    case 'AK':
      return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
    case 'ATP':
      return 'bg-green-100 text-green-700 border border-green-200';
    case 'DKV':
      return 'bg-gray-200 text-gray-700 border border-gray-300';
    case 'TKJ':
      return 'bg-blue-100 text-blue-700 border border-blue-200';
    case 'TKR':
      return 'bg-red-100 text-red-700 border border-red-200';
    default:
      return 'bg-brand/10 text-brand border border-brand/20';
  }
}

function getVerificationBadge(status) {
  switch (status) {
    case 'TERVERIFIKASI':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          TERVERIFIKASI
        </span>
      );
    case 'MENUNGGU_VALIDASI':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
          MENUNGGU VALIDASI
        </span>
      );
    case 'REVISI':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200">
          REVISI
        </span>
      );
    case 'DITOLAK':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
          DITOLAK
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
          {status || 'BELUM SUBMIT'}
        </span>
      );
  }
}

function formatDateID(isoString) {
  if (!isoString) return '-';
  try {
    return new Date(isoString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '-';
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('tokenAdmin');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/dashboard/summary`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          },
        },
      );

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        throw new Error(
          resData?.message || 'Gagal mengambil ringkasan data dashboard.',
        );
      }

      setSummary(resData.data);
    } catch (err) {
      setError(
        err?.message || 'Terjadi kesalahan jaringan saat memuat dashboard.',
      );
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardSummary();
  }, [fetchDashboardSummary]);

  if (loading) {
    return (
      <div className="glass !rounded-none p-20 flex flex-col items-center justify-center border border-border">
        <RefreshCw size={40} className="animate-spin text-brand mb-4" />
        <p className="text-text-muted text-sm font-semibold">
          Memuat informasi ringkasan dashboard PPDB...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass !rounded-none p-16 flex flex-col items-center justify-center border border-rose-200 bg-rose-50/40 text-center">
        <AlertCircle size={42} className="text-rose-500 mb-3" />
        <h2 className="text-lg font-extrabold text-rose-800 mb-1">
          Gagal Memuat Dashboard
        </h2>
        <p className="text-sm text-rose-700 mb-5 max-w-md">{error}</p>
        <button
          type="button"
          onClick={fetchDashboardSummary}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition-colors cursor-pointer"
        >
          <RefreshCw size={16} />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  const cards = summary?.summary_cards || {};
  const jurusanStats = summary?.jurusan_stats || {
    total_siswa_unik: 0,
    total_pilihan_jurusan: 0,
    items: [],
  };
  const docStats = summary?.document_stats || {};
  const selectionStats = summary?.selection_stats || {
    has_selection: false,
    per_jurusan: [],
  };
  const latestStudents = summary?.latest_students || [];

  const maxChartValue = Math.max(
    1,
    ...jurusanStats.items.map((i) =>
      Math.max(i.pendaftar_pilihan_1, i.pendaftar_pilihan_2, i.kuota),
    ),
  );

  const statCards = [
    {
      title: 'Total Seluruh Pendaftar',
      value: cards.total_pendaftar ?? 0,
      subtitle: 'Siswa unik terdaftar',
      icon: <Users size={26} />,
      cardBg: 'bg-brand',
      iconBox: 'bg-white/20 text-white',
    },
    {
      title: 'Pendaftar Terverifikasi',
      value: cards.terverifikasi ?? 0,
      subtitle: 'Status TERVERIFIKASI',
      icon: <CheckCircle2 size={26} />,
      cardBg: 'bg-green-600',
      iconBox: 'bg-white/20 text-white',
    },
    {
      title: 'Menunggu Verifikasi',
      value: cards.menunggu_verifikasi ?? 0,
      subtitle: 'Status MENUNGGU_VALIDASI',
      icon: <Clock size={26} />,
      cardBg: 'bg-yellow-500',
      iconBox: 'bg-white/20 text-white',
    },
    {
      title: 'Dokumen Perlu Revisi',
      value: cards.dokumen_perlu_revisi ?? 0,
      subtitle: 'Siswa memiliki dok. REVISI',
      icon: <FileWarning size={26} />,
      cardBg: 'bg-orange-500',
      iconBox: 'bg-white/20 text-white',
    },
    {
      title: 'Pendaftar Ditolak',
      value: cards.ditolak ?? 0,
      subtitle: 'Status DITOLAK',
      icon: <XCircle size={26} />,
      cardBg: 'bg-red-600',
      iconBox: 'bg-white/20 text-white',
    },
    {
      title: 'Siswa Diterima',
      value:
        cards.siswa_diterima !== null && cards.siswa_diterima !== undefined
          ? cards.siswa_diterima
          : '-',
      subtitle: selectionStats.has_selection
        ? 'Berdasarkan hasil seleksi'
        : 'Seleksi belum dijalankan',
      icon: <Award size={26} />,
      cardBg: 'bg-emerald-600',
      iconBox: 'bg-white/20 text-white',
    },
    {
      title: 'Siswa Tidak Diterima',
      value:
        cards.siswa_tidak_diterima !== null &&
        cards.siswa_tidak_diterima !== undefined
          ? cards.siswa_tidak_diterima
          : '-',
      subtitle: selectionStats.has_selection
        ? 'Berdasarkan hasil seleksi'
        : 'Seleksi belum dijalankan',
      icon: <UserX size={26} />,
      cardBg: 'bg-slate-600',
      iconBox: 'bg-white/20 text-white',
    },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-8">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-extrabold text-text-main mb-1">
            Dashboard Informasi PPDB
          </h1>
          <p className="text-text-muted text-[14px]">
            Ringkasan lengkap pendaftaran, verifikasi dokumen, kuota jurusan, dan hasil seleksi SMKN 1 Simpang Pematang.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardSummary}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
        >
          <RefreshCw size={15} />
          <span>Perbarui Data</span>
        </button>
      </div>

      {/* BAGIAN 1: RINGKASAN STATISTIK (7 KARTU) */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div
              key={card.title}
              className={`${card.cardBg} p-5 border border-border shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between gap-4 text-white`}
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-white/90 block">
                  {card.title}
                </span>
                <p className="text-3xl font-extrabold text-white mt-1">
                  {card.value}
                </p>
                <p className="text-[11px] text-white/80 font-medium mt-1">
                  {card.subtitle}
                </p>
              </div>
              <div
                className={`w-12 h-12 ${card.iconBox} flex items-center justify-center shrink-0`}
              >
                {card.icon}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BAGIAN 2: STATISTIK JURUSAN & PERBANDINGAN KUOTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Grafik Batang Jumlah Pendaftar Per Jurusan */}
        <div className="lg:col-span-5 bg-bg-card p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-brand/10 text-brand flex items-center justify-center">
                <BarChart3 size={19} />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-text-main">
                  Distribusi Pendaftar Per Jurusan
                </h2>
                <p className="text-[11px] text-text-muted">
                  {jurusanStats.total_siswa_unik} siswa unik &bull;{' '}
                  {jurusanStats.total_pilihan_jurusan} total pilihan jurusan
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold mb-4">
            <span className="inline-flex items-center gap-1.5 text-text-main">
              <span className="w-3 h-3 bg-brand inline-block" />
              Pilihan 1
            </span>
            <span className="inline-flex items-center gap-1.5 text-text-main">
              <span className="w-3 h-3 bg-amber-500 inline-block" />
              Pilihan 2
            </span>
          </div>

          <div className="space-y-4">
            {jurusanStats.items.map((item) => {
              const p1Width = Math.round(
                (item.pendaftar_pilihan_1 / maxChartValue) * 100,
              );
              const p2Width = Math.round(
                (item.pendaftar_pilihan_2 / maxChartValue) * 100,
              );
              return (
                <div key={item.jurusan} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-extrabold ${getJurusanBadgeClass(item.jurusan)}`}
                    >
                      {item.jurusan}
                    </span>
                    <span className="text-text-muted">
                      P1: <b className="text-brand">{item.pendaftar_pilihan_1}</b>{' '}
                      | P2:{' '}
                      <b className="text-amber-600">{item.pendaftar_pilihan_2}</b>{' '}
                      (Total: {item.total_pilihan})
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full h-2.5 bg-bg-soft border border-border/50 overflow-hidden">
                      <div
                        className="h-full bg-brand transition-all duration-500"
                        style={{ width: `${p1Width}%` }}
                      />
                    </div>
                    <div className="w-full h-2 bg-bg-soft border border-border/50 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-500"
                        style={{ width: `${p2Width}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Perbandingan Kuota & Pendaftar Jurusan */}
        <div className="lg:col-span-7 bg-bg-card border border-border shadow-sm overflow-hidden">
          <div className="p-5 px-6 border-b border-border flex items-center gap-2.5">
            <div className="w-9 h-9 bg-emerald-600/10 text-emerald-600 flex items-center justify-center">
              <GraduationCap size={19} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-text-main">
                Perbandingan Kuota &amp; Pendaftar Per Jurusan
              </h2>
              <p className="text-[11px] text-text-muted">
                Membandingkan kuota database, jumlah peminat (Pilihan 1 &amp; 2), jumlah diterima, dan sisa kuota.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-text-muted uppercase border-b border-border">
                <tr>
                  <th className="p-3.5 pl-6">Jurusan</th>
                  <th className="p-3.5 text-center">Kuota</th>
                  <th className="p-3.5 text-center">Pendaftar (P1 / P2)</th>
                  <th className="p-3.5 text-center">Diterima</th>
                  <th className="p-3.5 text-center">Sisa Kuota</th>
                  <th className="p-3.5 pr-6 text-center">% Terisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {jurusanStats.items.map((item) => (
                  <tr key={item.jurusan} className="hover:bg-slate-50/60">
                    <td className="p-3.5 pl-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-xs font-extrabold ${getJurusanBadgeClass(item.jurusan)}`}
                      >
                        {item.jurusan}
                      </span>
                      <span className="block text-[11px] text-text-muted mt-1">
                        {item.nama_jurusan}
                      </span>
                    </td>
                    <td className="p-3.5 text-center font-bold text-text-main">
                      {item.kuota}
                    </td>
                    <td className="p-3.5 text-center font-semibold text-text-main">
                      {item.pendaftar_pilihan_1} / {item.pendaftar_pilihan_2}
                    </td>
                    <td className="p-3.5 text-center font-extrabold text-emerald-600">
                      {selectionStats.has_selection ? item.diterima : '-'}
                    </td>
                    <td className="p-3.5 text-center font-bold text-text-main">
                      {item.sisa_kuota}
                    </td>
                    <td className="p-3.5 pr-6">
                      <div className="flex items-center gap-2">
                        <div className="w-full h-2 bg-slate-100 overflow-hidden min-w-[60px]">
                          <div
                            className="h-full bg-emerald-600"
                            style={{ width: `${item.persentase_terisi}%` }}
                          />
                        </div>
                        <span className="font-bold text-text-main w-11 text-right">
                          {item.persentase_terisi}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* BAGIAN 3 & 4: STATISTIK DOKUMEN & HASIL SELEKSI */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Statistik Verifikasi Dokumen */}
        <div className="lg:col-span-5 bg-bg-card p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-border">
            <div>
              <h2 className="text-sm font-extrabold text-text-main">
                Statistik Verifikasi Dokumen
              </h2>
              <p className="text-[11px] text-text-muted">
                Total {docStats.total_dokumen ?? 0} dokumen terunggah berdasarkan status
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="p-4 bg-yellow-500 text-white border border-border shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase">PENDING</span>
                <FileClock size={18} />
              </div>
              <p className="text-2xl font-black">
                {docStats.PENDING ?? 0}
              </p>
              <span className="text-[11px] text-white/85">
                Menunggu diperiksa
              </span>
            </div>

            <div className="p-4 bg-green-600 text-white border border-border shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase">APPROVED</span>
                <FileCheck size={18} />
              </div>
              <p className="text-2xl font-black">
                {docStats.APPROVED ?? 0}
              </p>
              <span className="text-[11px] text-white/85">
                Dokumen disetujui
              </span>
            </div>

            <div className="p-4 bg-orange-500 text-white border border-border shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase">REVISI</span>
                <FileWarning size={18} />
              </div>
              <p className="text-2xl font-black">
                {docStats.REVISI ?? 0}
              </p>
              <span className="text-[11px] text-white/85">
                Perlu diperbaiki siswa
              </span>
            </div>

            <div className="p-4 bg-red-600 text-white border border-border shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase">REJECTED</span>
                <XCircle size={18} />
              </div>
              <p className="text-2xl font-black">
                {docStats.REJECTED ?? 0}
              </p>
              <span className="text-[11px] text-white/85">
                Dokumen ditolak
              </span>
            </div>
          </div>
        </div>

        {/* Statistik Hasil Seleksi */}
        <div className="lg:col-span-7 bg-bg-card p-6 border border-border shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-border">
            <div>
              <h2 className="text-sm font-extrabold text-text-main">
                Hasil Seleksi Penerimaan Terakhir
              </h2>
              <p className="text-[11px] text-text-muted">
                Data diambil langsung dari hasil seleksi terakhir yang tersimpan di database.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/seleksi-penerimaan')}
              className="text-xs font-bold text-brand hover:text-brand-hover hover:underline cursor-pointer"
            >
              Kelola Seleksi &rarr;
            </button>
          </div>

          {!selectionStats.has_selection ? (
            <div className="p-8 bg-bg-soft border border-border text-center">
              <Award size={36} className="mx-auto text-text-muted mb-2" />
              <p className="text-sm font-bold text-text-main">
                Data Hasil Seleksi Belum Tersedia
              </p>
              <p className="text-xs text-text-muted mt-1 max-w-md mx-auto">
                Proses seleksi penerimaan belum pernah dijalankan oleh panitia. Jalankan seleksi pada menu <b>Seleksi Penerimaan</b> setelah nilai rapor dan nilai ujian diinput.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-brand text-white border border-border">
                  <span className="text-[11px] font-bold uppercase text-white/90">
                    Peserta Seleksi
                  </span>
                  <p className="text-xl font-black mt-0.5">
                    {selectionStats.total_peserta_seleksi}
                  </p>
                </div>
                <div className="p-3 bg-emerald-600 text-white border border-border">
                  <span className="text-[11px] font-bold uppercase text-white/90">
                    Diterima
                  </span>
                  <p className="text-xl font-black mt-0.5">
                    {selectionStats.total_diterima}
                  </p>
                </div>
                <div className="p-3 bg-rose-600 text-white border border-border">
                  <span className="text-[11px] font-bold uppercase text-white/90">
                    Tidak Diterima
                  </span>
                  <p className="text-xl font-black mt-0.5">
                    {selectionStats.total_tidak_diterima}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-border">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 text-text-muted uppercase border-b border-border">
                    <tr>
                      <th className="p-3">Jurusan</th>
                      <th className="p-3 text-center">Kuota</th>
                      <th className="p-3 text-center">Diterima</th>
                      <th className="p-3 text-center">Tidak Diterima</th>
                      <th className="p-3 text-center">% Kuota Terisi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {selectionStats.per_jurusan.map((item) => (
                      <tr key={item.jurusan} className="hover:bg-slate-50/60">
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 text-xs font-extrabold ${getJurusanBadgeClass(item.jurusan)}`}
                          >
                            {item.jurusan}
                          </span>
                        </td>
                        <td className="p-3 text-center font-semibold text-text-main">
                          {item.kuota}
                        </td>
                        <td className="p-3 text-center font-extrabold text-emerald-600">
                          {item.diterima}
                        </td>
                        <td className="p-3 text-center font-bold text-rose-600">
                          {item.tidak_diterima}
                        </td>
                        <td className="p-3 text-center font-bold text-brand">
                          {item.persentase_terisi}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BAGIAN 5: DAFTAR 10 PENDAFTAR TERBARU */}
      <section className="bg-bg-card border border-border shadow-sm overflow-hidden">
        <div className="p-5 px-6 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-text-main">
              10 Pendaftar Terbaru
            </h2>
            <p className="text-xs text-text-muted">
              Daftar calon siswa terbaru berdasarkan waktu pendaftaran.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-text-muted uppercase border-b border-border">
              <tr>
                <th className="p-4 pl-6">Kode PPDB</th>
                <th className="p-4">Nama Siswa</th>
                <th className="p-4">NISN</th>
                <th className="p-4">Pilihan Jurusan</th>
                <th className="p-4">Tanggal Daftar</th>
                <th className="p-4 text-center">Status Verifikasi</th>
                <th className="p-4 pr-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {latestStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="p-10 text-center text-text-muted text-sm font-semibold"
                  >
                    Belum ada calon siswa yang mendaftar.
                  </td>
                </tr>
              ) : (
                latestStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="p-4 pl-6 font-extrabold text-brand">
                      {student.no_daftar}
                    </td>
                    <td className="p-4 font-bold text-text-main text-sm">
                      {student.nama}
                    </td>
                    <td className="p-4 font-mono text-text-muted">
                      {student.nisn}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 font-bold ${getJurusanBadgeClass(student.jurusan_pilihan_1)}`}
                        >
                          P1: {student.jurusan_pilihan_1}
                        </span>
                        {student.jurusan_pilihan_2 && (
                          <span
                            className={`px-2 py-0.5 font-bold ${getJurusanBadgeClass(student.jurusan_pilihan_2)}`}
                          >
                            P2: {student.jurusan_pilihan_2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-text-muted font-medium">
                      {formatDateID(student.created_at)}
                    </td>
                    <td className="p-4 text-center">
                      {getVerificationBadge(student.verification_status)}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/validasi-berkas/proses/${student.id}`)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-600 hover:bg-slate-700 text-white font-bold transition-colors cursor-pointer"
                      >
                        <Eye size={14} />
                        <span>Detail</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}