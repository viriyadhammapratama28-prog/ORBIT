"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  GraduationCap,
  CheckCircle2,
  UserCheck,
  PlusCircle,
  Filter,
} from "lucide-react";
import {
  AppointmentRecord,
  PsychologistModel,
  PsychologistProfile,
} from "@/models/PsychologistModel";

interface PsychologistDirectoryProps {
  onAddReferralToBoard: (psychologist: PsychologistProfile) => void;
}

const CATEGORIES = [
  "Semua Spesialisasi",
  "Stres Akademik",
  "Kecemasan",
  "Karir & Jurusan",
  "Burnout & Regulasi Emosi",
] as const;

export const PsychologistDirectory: React.FC<PsychologistDirectoryProps> = ({
  onAddReferralToBoard,
}) => {
  const psychologists = PsychologistModel.getAll();
  const [selectedCategory, setSelectedCategory] = useState<string>(
    "Semua Spesialisasi"
  );
  const [bookingTarget, setBookingTarget] =
    useState<PsychologistProfile | null>(null);
  const [studentName, setStudentName] = useState("");
  const [preferredSlot, setPreferredSlot] = useState("");
  const [notes, setNotes] = useState("");
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setAppointments(PsychologistModel.getAppointments());
  }, []);

  const filteredList =
    selectedCategory === "Semua Spesialisasi"
      ? psychologists
      : psychologists.filter((p) => p.primaryCategory === selectedCategory);

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget || !studentName.trim()) return;

    const record: AppointmentRecord = {
      id: `apt-${Date.now()}`,
      psychologistId: bookingTarget.id,
      psychologistName: bookingTarget.name,
      studentName: studentName.trim(),
      preferredSlot: preferredSlot.trim() || bookingTarget.schedule,
      notes: notes.trim() || "Konsultasi awal mahasiswa baru",
      bookedAt: new Date().toISOString(),
    };

    const updated = PsychologistModel.saveAppointment(record);
    setAppointments(updated);
    onAddReferralToBoard(bookingTarget);

    setToastMessage(
      `Simulasi janji temu dengan ${bookingTarget.name} berhasil tercatat dan ditambahkan ke kolom Rujukan Psikolog.`
    );
    setBookingTarget(null);
    setStudentName("");
    setPreferredSlot("");
    setNotes("");
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-900">
            Direktori Psikolog & Konselor Kampus
          </h2>
          <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
            Daftar tenaga profesional berdasarkan spesialisasi klinis dan akademik. Anda dapat melakukan simulasi penjadwalan janji temu atau menyimpan profil psikolog langsung ke papan Ruang Pulih.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={15} className="text-slate-400 mr-1" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation Toast */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs font-medium text-teal-900">
            <CheckCircle2 size={16} className="text-teal-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs font-semibold text-teal-700 hover:text-teal-900"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Psychologist Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredList.map((psy) => (
          <div
            key={psy.id}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4 hover:border-slate-300 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200 mb-1.5">
                    {psy.primaryCategory}
                  </span>
                  <h3 className="text-base font-semibold text-slate-900">
                    {psy.name}
                  </h3>
                  <p className="text-xs text-slate-500">{psy.title}</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {psy.bio}
              </p>

              {/* Specializations Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {psy.specialization.map((spec, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              {/* Meta Details */}
              <div className="pt-2 space-y-1.5 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <GraduationCap size={14} className="text-slate-400 shrink-0" />
                  <span>
                    Alumni {psy.almaMater} ({psy.experienceYears} tahun praktik)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-slate-400 shrink-0" />
                  <span>{psy.schedule}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck size={14} className="text-slate-400 shrink-0" />
                  <span>{psy.sessionType}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBookingTarget(psy);
                  setPreferredSlot(psy.schedule);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors"
              >
                <Calendar size={14} />
                <span>Simulasi Janji Temu</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onAddReferralToBoard(psy);
                  setToastMessage(
                    `Profil ${psy.name} berhasil ditambahkan sebagai kartu di kolom Rujukan Psikolog.`
                  );
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition-colors"
                title="Simpan ke Board Ruang Pulih"
              >
                <PlusCircle size={14} />
                <span>Simpan</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Riwayat Simulasi Janji Temu */}
      {appointments.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Jadwal Simulasi Janji Temu Tercatat ({appointments.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-900">
                    {apt.psychologistName}
                  </p>
                  <p className="text-xs text-slate-600">
                    Mahasiswa: {apt.studentName} | Jadwal: {apt.preferredSlot}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Catatan: {apt.notes}
                  </p>
                </div>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                  Terjadwal
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Simulasi Janji Temu */}
      {bookingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-base font-semibold text-slate-900">
                Simulasi Janji Temu Konseling
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {bookingTarget.name} ({bookingTarget.title})
              </p>
            </div>

            <form onSubmit={handleConfirmBooking} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Nama Mahasiswa
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Masukkan nama panggilan atau lengkap..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Preferensi Hari & Jam Sesi
                </label>
                <input
                  type="text"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Topik atau Keluhan Singkat
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Merasa cemas berlebihan menghadapi tugas semester awal..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingTarget(null)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium hover:bg-slate-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700"
                >
                  Konfirmasi & Simpan ke Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
