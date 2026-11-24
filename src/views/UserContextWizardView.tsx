"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  School,
  Compass,
  HeartHandshake,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Layers,
  X,
  User,
  BookOpen,
  Clock,
  Home,
  Shield,
  Moon,
  Smile,
} from "lucide-react";
import { UserProfile, UserContextData, EducationStatus } from "@/models/AuthModel";

interface UserContextWizardViewProps {
  user: UserProfile;
  onComplete: (contextData: UserContextData) => void;
  onCancel?: () => void;
}

export const UserContextWizardView: React.FC<UserContextWizardViewProps> = ({
  user,
  onComplete,
  onCancel,
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  // Form State initialized from existing user data or sensible defaults
  const [name, setName] = useState(user.name || "");
  const [educationStatus, setEducationStatus] = useState<EducationStatus>(
    user.educationStatus || "camaba"
  );

  // Camaba options
  const [gradeLevel, setGradeLevel] = useState(user.gradeLevel || "Kelas 12");
  const [majorSpecialization, setMajorSpecialization] = useState(
    user.majorSpecialization || "IPA / Saintek"
  );

  // Mahasiswa options
  const [studyProgram, setStudyProgram] = useState(
    user.studyProgram || (user.institution?.includes("Teknik") ? "Teknik Informatika" : "")
  );
  const [semester, setSemester] = useState(user.semester || "Semester 1–2");

  // Academic Focus
  const [academicFocus, setAcademicFocus] = useState(
    user.academicFocus ||
      (educationStatus === "camaba"
        ? "Menentukan jurusan kuliah yang sesuai minat"
        : "Menguasai mata kuliah inti & IPK")
  );

  // Extracurricular
  const [extracurricularActivity, setExtracurricularActivity] = useState(
    user.extracurricularActivity || "Fokus penuh akademik"
  );

  // Learning Barrier
  const [learningBarrier, setLearningBarrier] = useState(
    user.learningBarrier || "Susah mulai karena kewalahan (procrastination)"
  );

  // Step 2 States: Keseharian & Kondisi Diri
  const [livingCondition, setLivingCondition] = useState(
    user.livingCondition || "Tinggal bersama orang tua / keluarga"
  );

  const [additionalRoles, setAdditionalRoles] = useState<string[]>(
    user.additionalRoles || ["Fokus penuh sebagai pelajar/mahasiswa"]
  );

  const [supportSystem, setSupportSystem] = useState<string[]>(
    user.supportSystem || ["Ada keluarga/teman tempat bercerita terbuka"]
  );

  const [sleepAndPhysicalRhythm, setSleepAndPhysicalRhythm] = useState<string[]>(
    user.sleepAndPhysicalRhythm || ["Jam tidur cukup teratur"]
  );

  const [aiCompanionStyle, setAiCompanionStyle] = useState(
    user.aiCompanionStyle || "Validasi Empatik & Ruang Cerita Aman"
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Switch education status handler
  const handleSelectEducationStatus = (status: EducationStatus) => {
    setEducationStatus(status);
    if (status === "camaba") {
      setAcademicFocus("Menentukan jurusan kuliah yang sesuai minat");
    } else {
      setAcademicFocus("Menguasai mata kuliah inti & IPK");
      if (!studyProgram) {
        setStudyProgram("Teknik Informatika");
      }
    }
  };

  // Helper for multi-select toggling
  const toggleMultiSelect = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) => {
    if (list.includes(item)) {
      if (list.length > 1) {
        setList(list.filter((i) => i !== item));
      }
    } else {
      setList([...list, item]);
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Mohon masukkan nama lengkap atau panggilan Anda.");
      return;
    }

    if (educationStatus === "mahasiswa" && !studyProgram.trim()) {
      setErrorMessage("Mohon isi Program Studi / Jurusan Anda.");
      return;
    }

    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const contextData: UserContextData = {
      hasCompletedContext: true,
      educationStatus,
      gradeLevel: educationStatus === "camaba" ? gradeLevel : undefined,
      majorSpecialization:
        educationStatus === "camaba" ? majorSpecialization : undefined,
      studyProgram:
        educationStatus === "mahasiswa" ? studyProgram.trim() : undefined,
      semester: educationStatus === "mahasiswa" ? semester : undefined,
      academicFocus,
      extracurricularActivity,
      learningBarrier,
      livingCondition,
      additionalRoles,
      supportSystem,
      sleepAndPhysicalRhythm,
      aiCompanionStyle,
    };

    onComplete(contextData);
  };

  // Options definitions
  const camabaFocusOptions = [
    "Menentukan jurusan kuliah yang sesuai minat",
    "Mempertimbangkan peluang beasiswa / biaya",
    "Persiapan seleksi masuk (SNBP / SNBT)",
  ];

  const mahasiswaFocusOptions = [
    "Menguasai mata kuliah inti & IPK",
    "Menentukan peminatan / topik riset skripsi",
    "Persiapan magang & arah karier lulusan",
  ];

  const extracurricularOptions = [
    "Fokus penuh akademik",
    "Aktif organisasi / kepanitiaan",
    "Ikut bimbel / kursus tambahan",
    "Sekolah/kuliah sambil kerja part-time / freelance",
  ];

  const learningBarrierOptions = [
    "Susah mulai karena kewalahan (procrastination)",
    "Gampang lupa / blank saat ujian",
    "Keteteran membagi waktu & deadline tim",
  ];

  const livingConditionOptions = [
    "Tinggal bersama orang tua / keluarga",
    "Ngekos sendiri (perantau)",
    "Asrama / kontrakan bersama teman",
  ];

  const additionalRolesOptions = [
    "Fokus penuh sebagai pelajar/mahasiswa",
    "Tumpuan harapan keluarga (anak pertama / sandwich)",
    "Sekolah/kuliah sambil kerja part-time / freelance",
    "Tanggung jawab organisasi / kepanitiaan berat",
  ];

  const supportSystemOptions = [
    "Ada keluarga/teman tempat bercerita terbuka",
    "Punya teman tapi sungkan cerita masalah berat",
    "Cenderung memendam sendiri / merasa terasing",
  ];

  const sleepRhythmOptions = [
    "Jam tidur cukup teratur",
    "Sering begadang / jam tidur berantakan",
    "Mudah lelah fisik & kehilangan energi",
    "Sering sakit kepala / tegang otot saat stres",
  ];

  const aiCompanionStyleOptions = [
    {
      title: "Analisis Pola Pikir & Reframing Ilmiah",
      desc: "Menelaah sumber kecemasan secara logis dan menyusun sudut pandang baru yang rasional.",
    },
    {
      title: "Langkah Praktis Menenangkan Diri",
      desc: "Fokus pada instruksi relaksasi nafas, grounding, dan checklist aksi konkret yang bisa langsung dicoba.",
    },
    {
      title: "Validasi Empatik & Ruang Cerita Aman",
      desc: "Mendengarkan tanpa menghakimi, mengakui kelelahanmu, dan memberikan kehangatan tanpa toxic positivity.",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col justify-between">
      {/* Top Header Bar */}
      <nav className="w-full bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Layers size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                ORBIT
              </h1>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Personalisasi Akun
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Pengisian Konteks Belajar & Kesejahteraan Diri
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <X size={14} />
            <span>Tutup / Batal</span>
          </button>
        )}
      </nav>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 flex-1">
        {/* Progress Tracker Banner */}
        <div className="mb-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Langkah {step} dari 2
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                {step === 1
                  ? "Konteks Akademik & Target Belajar"
                  : "Konteks Keseharian & Kondisi Diri"}
              </h2>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                step === 1
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              {step === 1 ? "Pilar Akademik" : "Pilar Mental & AI"}
            </span>
          </div>

          {/* Stepper Progress Bar */}
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div
              className={`h-full transition-all duration-300 ${
                step === 1 ? "w-1/2 bg-blue-600" : "w-full bg-emerald-600"
              }`}
            />
          </div>
          <p className="text-xs text-slate-500">
            {step === 1
              ? "Informasi ini membantu ORBIT dan Tanya Jurusan AI menyajikan rekomendasi kurikulum, karier, atau strategi seleksi yang presisi."
              : "Informasi ini menjadi latar belakang bagi Asisten AI Skrining Mental dan Validasi Jurnal untuk merespons secara empatik tanpa mengharuskan Anda bercerita dari nol."}
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <span className="font-semibold">Perhatian:</span> {errorMessage}
          </div>
        )}

        {/* STEP 1: KONTEKS AKADEMIK & TARGET BELAJAR */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="space-y-6">
            {/* Input 1: Nama Lengkap / Panggilan */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <User size={15} className="text-blue-600" />
                <span>Nama Lengkap / Nama Panggilan</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Bima Arya Wijaya"
                required
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-slate-800 placeholder-slate-400"
              />
            </div>

            {/* Input 2: Status Pendidikan Saat Ini */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <GraduationCap size={16} className="text-blue-600" />
                  <span>Status Pendidikan Saat Ini</span>
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih peran Anda saat ini agar fitur akademik menyesuaikan alurnya.
                </p>
              </div>

              {/* Two Choice Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectEducationStatus("camaba")}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                    educationStatus === "camaba"
                      ? "bg-blue-50/80 border-blue-500 text-blue-950 shadow-xs"
                      : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Pelajar SMA/SMK (Camaba)</span>
                    {educationStatus === "camaba" && (
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <Check size={11} strokeWidth={2.5} />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Eksplorasi prodi dari awal, pemetaan minat bakat, dan strategi SNBP/SNBT.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectEducationStatus("mahasiswa")}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                    educationStatus === "mahasiswa"
                      ? "bg-blue-50/80 border-blue-500 text-blue-950 shadow-xs"
                      : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Mahasiswa Aktif</span>
                    {educationStatus === "mahasiswa" && (
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                        <Check size={11} strokeWidth={2.5} />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Bedah mata kuliah inti, konsentrasi peminatan, riset, dan persiapan karier.
                  </p>
                </button>
              </div>

              {/* Camaba Sub-fields: Tingkat Kelas & Peminatan */}
              {educationStatus === "camaba" && (
                <div className="pt-2 border-t border-slate-100 space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">
                      Tingkat Kelas
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Kelas 10", "Kelas 11", "Kelas 12"].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setGradeLevel(lvl)}
                          className={`py-2 px-3 rounded-lg text-xs font-medium border text-center transition-all ${
                            gradeLevel === lvl
                              ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">
                      Peminatan / Jurusan Sekolah
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {["IPA / Saintek", "IPS / Soshum", "Bahasa / Kejuruan SMK"].map(
                        (spec) => (
                          <button
                            key={spec}
                            type="button"
                            onClick={() => setMajorSpecialization(spec)}
                            className={`py-2 px-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                              majorSpecialization === spec
                                ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {spec}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Mahasiswa Sub-fields: Program Studi & Semester */}
              {educationStatus === "mahasiswa" && (
                <div className="pt-2 border-t border-slate-100 space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">
                      Program Studi / Jurusan Kuliah
                    </label>
                    <input
                      type="text"
                      value={studyProgram}
                      onChange={(e) => setStudyProgram(e.target.value)}
                      placeholder="Contoh: Teknik Informatika, Psikologi, Manajemen, Ilmu Komunikasi..."
                      required
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-slate-800 placeholder-slate-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">
                      Semester Saat Ini
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {["Semester 1–2", "Semester 3–4", "Semester 5–6", "Semester 7+"].map(
                        (smt) => (
                          <button
                            key={smt}
                            type="button"
                            onClick={() => setSemester(smt)}
                            className={`py-2 px-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                              semester === smt
                                ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {smt}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input 3: Fokus Utama Akademik Saat Ini */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Compass size={15} className="text-blue-600" />
                <span>Fokus Utama Akademik Saat Ini</span>
              </label>

              <div className="space-y-2">
                {(educationStatus === "camaba"
                  ? camabaFocusOptions
                  : mahasiswaFocusOptions
                ).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAcademicFocus(opt)}
                    className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-3 ${
                      academicFocus === opt
                        ? "bg-blue-50/80 border-blue-500 text-blue-950 font-semibold"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span>{opt}</span>
                    {academicFocus === opt && (
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check size={11} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Input 4: Aktivitas di Luar Jam Belajar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Clock size={15} className="text-blue-600" />
                <span>Aktivitas di Luar Jam Belajar</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {extracurricularOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setExtracurricularActivity(opt)}
                    className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-2 ${
                      extracurricularActivity === opt
                        ? "bg-blue-50/80 border-blue-500 text-blue-950 font-semibold"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {extracurricularActivity === opt && (
                      <span className="w-3.5 h-3.5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check size={10} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Input 5: Hambatan Belajar Terbesar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <BookOpen size={15} className="text-blue-600" />
                <span>Hambatan Belajar Terbesar Saat Ini</span>
              </label>

              <div className="space-y-2">
                {learningBarrierOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLearningBarrier(opt)}
                    className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-3 ${
                      learningBarrier === opt
                        ? "bg-blue-50/80 border-blue-500 text-blue-950 font-semibold"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span>{opt}</span>
                    {learningBarrier === opt && (
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check size={11} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Next Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <span>Lanjut ke Tahap 2: Konteks Keseharian & Diri</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: KONTEKS KESEHARIAN & KONDISI DIRI */}
        {step === 2 && (
          <form onSubmit={handleFinalSubmit} className="space-y-6">
            {/* Input 1: Kondisi Tempat Tinggal (Single Choice) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Home size={15} className="text-emerald-600" />
                <span>Kondisi Tempat Tinggal Saat Ini</span>
              </label>
              <div className="space-y-2">
                {livingConditionOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLivingCondition(opt)}
                    className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-3 ${
                      livingCondition === opt
                        ? "bg-emerald-50/80 border-emerald-500 text-emerald-950 font-semibold"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span>{opt}</span>
                    {livingCondition === opt && (
                      <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Check size={11} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Input 2: Beban Peran Tambahan (Multi-Select) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Shield size={15} className="text-emerald-600" />
                  <span>Beban Peran Tambahan yang Dipikul</span>
                </label>
                <span className="text-[11px] text-slate-400">Pilih 1 atau lebih</span>
              </div>
              <div className="space-y-2 pt-1">
                {additionalRolesOptions.map((opt) => {
                  const isSelected = additionalRoles.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        toggleMultiSelect(additionalRoles, setAdditionalRoles, opt)
                      }
                      className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-emerald-50/80 border-emerald-500 text-emerald-950 font-semibold"
                          : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <span>{opt}</span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check size={11} strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input 3: Lingkar Dukungan / Support System (Multi-Select) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <HeartHandshake size={15} className="text-emerald-600" />
                  <span>Lingkar Dukungan (Support System)</span>
                </label>
                <span className="text-[11px] text-slate-400">Pilih 1 atau lebih</span>
              </div>
              <div className="space-y-2 pt-1">
                {supportSystemOptions.map((opt) => {
                  const isSelected = supportSystem.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        toggleMultiSelect(supportSystem, setSupportSystem, opt)
                      }
                      className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-emerald-50/80 border-emerald-500 text-emerald-950 font-semibold"
                          : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <span>{opt}</span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check size={11} strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input 4: Ritme Istirahat & Kondisi Fisik (Multi-Select) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Moon size={15} className="text-emerald-600" />
                  <span>Ritme Istirahat & Kondisi Fisik Akhir-Akhir Ini</span>
                </label>
                <span className="text-[11px] text-slate-400">Pilih 1 atau lebih</span>
              </div>
              <div className="space-y-2 pt-1">
                {sleepRhythmOptions.map((opt) => {
                  const isSelected = sleepAndPhysicalRhythm.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        toggleMultiSelect(
                          sleepAndPhysicalRhythm,
                          setSleepAndPhysicalRhythm,
                          opt
                        )
                      }
                      className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-emerald-50/80 border-emerald-500 text-emerald-950 font-semibold"
                          : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <span>{opt}</span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check size={11} strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input 5: Gaya Pendampingan AI yang Disukai (Single Choice) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Smile size={15} className="text-emerald-600" />
                <span>Gaya Pendampingan AI yang Disukai</span>
              </label>

              <div className="space-y-2.5">
                {aiCompanionStyleOptions.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setAiCompanionStyle(item.title)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                      aiCompanionStyle === item.title
                        ? "bg-emerald-50/80 border-emerald-500 text-emerald-950 shadow-2xs"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold">{item.title}</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    {aiCompanionStyle === item.title && (
                      <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={11} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5"
              >
                <ArrowLeft size={15} />
                <span>Kembali ke Tahap 1</span>
              </button>

              <button
                type="submit"
                className="flex-1 w-full py-3 px-5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                <span>Simpan Konteks & Masuk ke ORBIT</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
