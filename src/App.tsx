// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// === Firebase 連線設定 ===
const firebaseConfig = {
  apiKey: 'AIzaSyD4fOYP3yVyZ4NxXZdSWYZr5Z6Oc_lX8fQ',
  authDomain: 'dailytasks-4d281.firebaseapp.com',
  projectId: 'dailytasks-4d281',
  storageBucket: 'dailytasks-4d281.firebasestorage.app',
  messagingSenderId: '955083665386',
  appId: '1:955083665386:web:515c82426eda8210660c93',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// === 座標距離計算 ===
function getDistanceFromLatLonInM(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// === 圖示組件 ===
const I = ({ children, c = '', onClick }) => (
  <svg
    onClick={onClick}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={c}
  >
    {children}
  </svg>
);
const User = ({ c }) => (
  <I c={c}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </I>
);
const Trash2 = ({ c }) => (
  <I c={c}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </I>
);
const PlusCircle = ({ c }) => (
  <I c={c}>
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12h8" />
    <path d="M12 8v8" />
  </I>
);
const ShieldCheck = ({ c }) => (
  <I c={c}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </I>
);
const Store = ({ c }) => (
  <I c={c}>
    <path d="m2 7 4.38-5.46a2 2 0 0 1 1.56-.78h8.12a2 2 0 0 1 1.56.78L22 7" />
    <path d="M2 13v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6" />
    <path d="M2 7h20" />
  </I>
);
const XCircle = ({ c }) => (
  <I c={c}>
    <circle cx="12" cy="12" r="10" />
    <path d="m15 9-6 6" />
    <path d="m9 9 6 6" />
  </I>
);
const CheckCircle2 = ({ c }) => (
  <I c={c}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <path d="m9 11 3 3L22 4" />
  </I>
);
const Bell = ({ c }) => (
  <I c={c}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </I>
);
const LogOut = ({ c }) => (
  <I c={c}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </I>
);
const Edit = ({ c }) => (
  <I c={c}>
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </I>
);
const SproutLeaf = ({ c }) => (
  <I c={c}>
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 12" />
  </I>
);
const ClipboardCheck = ({ c }) => (
  <I c={c}>
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1Z" />
    <path d="m9 14 2 2 4-4" />
  </I>
);
const Lock = ({ c }) => (
  <I c={c}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </I>
);
const Settings = ({ c }) => (
  <I c={c}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </I>
);
const Camera = ({ c }) => (
  <I c={c}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </I>
);
const MapPin = ({ c }) => (
  <I c={c}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </I>
);
const Search = ({ c }) => (
  <I c={c}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </I>
);
const CircleOutline = ({ c }) => (
  <I c={c}>
    <circle cx="12" cy="12" r="9" />
  </I>
);
const XOutline = ({ c }) => (
  <I c={c}>
    <path d="M18 6L6 18M6 6l12 12" />
  </I>
);
const Mic = ({ c }) => (
  <I c={c}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" x2="12" y1="19" y2="22" />
  </I>
);
const MonitorPlay = ({ c }) => (
  <I c={c}>
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <path d="M8 21h8" />
    <path d="M12 17v4" />
    <path d="m10 8 6 4-6 4Z" />
  </I>
);
const Square = ({ c }) => (
  <I c={c}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
  </I>
);
const CheckSquare = ({ c }) => (
  <I c={c}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="m9 12 2 2 4-4" />
  </I>
);
const Send = ({ c }) => (
  <I c={c}>
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </I>
);
const BarChart = ({ c }) => (
  <I c={c}>
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </I>
);
const CalendarIcon = ({ c }) => (
  <I c={c}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </I>
);
const ChevronRight = ({ c }) => (
  <I c={c}>
    <polyline points="9 18 15 12 9 6" />
  </I>
);
const ChevronLeft = ({ c }) => (
  <I c={c}>
    <polyline points="15 18 9 12 15 6" />
  </I>
);
const AlertTriangle = ({ c }) => (
  <I c={c}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </I>
);
const PenTool = ({ c }) => (
  <I c={c}>
    <path d="m12 19 7-7 3 3-7 7-3-3z" />
    <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="m2 2 7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </I>
);
const RefreshCw = ({ c }) => (
  <I c={c}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </I>
);
const Award = ({ c }) => (
  <I c={c}>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </I>
);

const customStyles = `
  .soft-shadow { box-shadow: 0 12px 32px -4px rgba(0, 0, 0, 0.08), 0 4px 12px -4px rgba(0, 0, 0, 0.04); }
  .bottom-nav-shadow { box-shadow: 0 -8px 32px -4px rgba(0, 0, 0, 0.1); }
  .badge-solid-manager { background-color: #242424; color: white; }
  .badge-solid-deputy { background-color: #525252; color: white; }
  .badge-solid-leader { background-color: #8C8C8C; color: white; }
  .badge-solid-reserve { background-color: #A3A3A3; color: white; }
  .badge-solid-staff { background-color: #E0E0E0; color: #1A1A1A; }
  .badge-solid-intern { background-color: #F1F8F5; color: #2F7E5B; }
  .badge-solid-default { background-color: #F0F2F5; color: #4b5563; }
  .premium-dark-card { background-color: #242424; box-shadow: 0 16px 40px -10px rgba(0, 0, 0, 0.15); }
  .hide-scrollbar::-webkit-scrollbar { display: none; }
  .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  select { -webkit-appearance: none; -moz-appearance: none; appearance: none; }
  summary { list-style: none; outline: none; }
  summary::-webkit-details-marker { display: none; }
`;

const RoleBadge = ({ role }) => {
  let badgeClass = 'badge-solid-default';
  let icon = null;
  if (role === '店長') badgeClass = 'badge-solid-manager';
  else if (role === '副店長') badgeClass = 'badge-solid-deputy';
  else if (role === '組長') badgeClass = 'badge-solid-leader';
  else if (role === '儲備') badgeClass = 'badge-solid-reserve';
  else if (role === '正職' || role === '兼職') badgeClass = 'badge-solid-staff';
  else if (role?.includes('實習')) {
    badgeClass = 'badge-solid-intern';
    icon = <SproutLeaf c="w-3.5 h-3.5 mr-1 fill-current" />;
  }
  return (
    <span
      className={`px-3 py-1 rounded-full text-[10px] font-bold inline-flex items-center tracking-wider ${badgeClass}`}
    >
      {icon}
      {role ? String(role) : ''}
    </span>
  );
};

// === 簽名畫板組件 ===
const SignaturePad = ({ onSave }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1A1A1A';
  }, []);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0)
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };

  const start = (e) => {
    setIsDrawing(true);
    const { x, y } = getCoords(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y } = getCoords(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };
  const stop = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const ctx = canvasRef.current.getContext('2d');
    ctx.closePath();
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full relative mb-4">
        <p className="absolute top-2 left-3 text-[10px] text-gray-400 font-bold pointer-events-none">
          請在此處滑動簽名
        </p>
        <canvas
          ref={canvasRef}
          onMouseDown={start}
          onMouseMove={draw}
          onMouseUp={stop}
          onMouseLeave={stop}
          onTouchStart={start}
          onTouchMove={draw}
          onTouchEnd={stop}
          className="w-full h-[180px] bg-white border-2 border-dashed border-gray-300 rounded-xl touch-none shadow-inner"
        />
      </div>
      <div className="flex gap-3 w-full">
        <button
          type="button"
          onClick={() => {
            const c = canvasRef.current;
            c.getContext('2d').clearRect(0, 0, c.width, c.height);
          }}
          className="flex-1 py-3.5 bg-gray-200 text-gray-700 rounded-full font-bold text-sm hover:bg-gray-300 transition-colors"
        >
          清除重簽
        </button>
        <button
          type="button"
          onClick={() => onSave(canvasRef.current.toDataURL('image/png'))}
          className="flex-1 py-3.5 bg-[#D85E38] text-white rounded-full font-bold text-sm shadow-lg hover:bg-[#C25330] transition-colors"
        >
          確認送出
        </button>
      </div>
    </div>
  );
};

// === 橫式成就解鎖進度條元件 ===
const AchievementProgress = ({ emp, categories, exams, compact = false }) => {
  return (
    <div
      className={`flex items-center overflow-x-auto hide-scrollbar ${
        compact
          ? 'gap-0 scale-75 sm:scale-90 origin-right'
          : 'gap-0 pb-6 pt-2 relative'
      }`}
    >
      {categories.map((cat, index) => {
        const catExams = exams.filter(
          (e) => e.categoryId === cat.id || (!e.categoryId && index === 0)
        );
        const total = catExams.length;
        let passedCount = 0;
        catExams.forEach((exam) => {
          const record = emp?.examRecords?.[exam.id];
          if (
            record === 'passed' ||
            (record && typeof record === 'object' && record.status === 'passed')
          )
            passedCount++;
        });
        const isPassed = total > 0 && passedCount === total;

        let isNextPassed = false;
        if (index < categories.length - 1) {
          const nextCat = categories[index + 1];
          const nextCatExams = exams.filter(
            (e) =>
              e.categoryId === nextCat.id || (!e.categoryId && index + 1 === 0)
          );
          const nextTotal = nextCatExams.length;
          let nextPassedCount = 0;
          nextCatExams.forEach((exam) => {
            const record = emp?.examRecords?.[exam.id];
            if (
              record === 'passed' ||
              (record &&
                typeof record === 'object' &&
                record.status === 'passed')
            )
              nextPassedCount++;
          });
          isNextPassed = nextTotal > 0 && nextPassedCount === nextTotal;
        }

        return (
          <div key={cat.id} className="flex items-center flex-shrink-0">
            <div className="flex flex-col items-center relative group">
              <div
                className={`rounded-full flex items-center justify-center text-xs z-10 shadow-sm transition-colors duration-300
                 ${compact ? 'w-6 h-6' : 'w-8 h-8'}
                 ${
                   isPassed
                     ? 'bg-[#3B82F6] text-white border-none'
                     : 'bg-white text-gray-300 border-2 border-gray-200'
                 }`}
              >
                {isPassed ? (
                  <svg
                    className={`${compact ? 'w-3 h-3' : 'w-5 h-5'}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                ) : (
                  <Lock c={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
                )}
              </div>
              {!compact && (
                <span
                  className={`absolute -bottom-5 text-[9px] font-bold whitespace-nowrap ${
                    isPassed ? 'text-gray-700' : 'text-gray-400'
                  }`}
                >
                  {cat.name && cat.name.length > 5
                    ? String(cat.name).substring(0, 5) + '..'
                    : String(cat.name || '')}
                </span>
              )}
            </div>

            {index < categories.length - 1 && (
              <div
                className={`h-1.5 transition-colors duration-300 ${
                  compact ? 'w-6' : 'w-10 sm:w-14'
                } ${isNextPassed ? 'bg-[#3B82F6]' : 'bg-gray-100'}`}
              ></div>
            )}

            {index === categories.length - 1 && (
              <>
                <div
                  className={`h-1.5 transition-colors duration-300 ${
                    compact ? 'w-4' : 'w-6 sm:w-8'
                  } ${isPassed ? 'bg-[#3B82F6]' : 'bg-gray-100'}`}
                ></div>
                <div
                  className={`flex items-center justify-center rounded-full font-black shadow-sm z-10 transition-all duration-300 ${
                    compact ? 'px-2 py-1 text-[9px]' : 'px-3 py-1.5 text-[11px]'
                  } ${
                    isPassed
                      ? 'bg-[#3B82F6] text-white shadow-blue-500/30'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  ★ +100
                </div>
              </>
            )}
          </div>
        );
      })}
      {categories.length === 0 && (
        <span className="text-xs text-gray-400 font-bold">尚無分類資料</span>
      )}
    </div>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [currentUserName, setCurrentUserName] = useState('');
  const [showSecretModal, setShowSecretModal] = useState(false);
  const [showGpsModal, setShowGpsModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [hasShownLoginNotice, setHasShownLoginNotice] = useState(false);
  const [isCheckingGPS, setIsCheckingGPS] = useState(false);
  const [secretPwd, setSecretPwd] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('records');
  const [toast, setToast] = useState(null);

  const jobRoles = [
    '店長',
    '副店長',
    '組長',
    '儲備',
    '正職',
    '兼職',
    '實習正職',
    '實習兼職',
  ];

  const [stores, setStores] = useState([]);
  const [exams, setExams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [pendingAccounts, setPendingAccounts] = useState([]);
  const [categories, setCategories] = useState([]);

  // 考試狀態
  const [editingExamId, setEditingExamId] = useState(null);
  const [editExamData, setEditExamData] = useState({
    type: 'basic',
    title: '',
    subtitle: '',
    description: '',
    options: ['', '', '', ''],
    correctAnswer: '',
  });
  const [deletingExamId, setDeletingExamId] = useState(null);

  // 考試作答前選擇考官與開始狀態
  const [selectedProctor, setSelectedProctor] = useState('');
  const [examStarted, setExamStarted] = useState(false);

  // 人員名單狀態
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStoreFilter, setActiveStoreFilter] = useState('all');

  const [regAvatarFile, setRegAvatarFile] = useState(null);
  const [regAvatarPreview, setRegAvatarPreview] = useState(null);

  // 平時紀錄與檢討紀錄狀態
  const [dailyItems, setDailyItems] = useState([]);
  const [recordTab, setRecordTab] = useState('mine');
  const [recordAdminMode, setRecordAdminMode] = useState('grade');
  const [editingDailyItemId, setEditingDailyItemId] = useState(null);
  const [editDailyItemData, setEditDailyItemData] = useState({
    title: '',
    targetRoles: [],
  });
  const [deletingDailyItemId, setDeletingDailyItemId] = useState(null);
  const [selectedRecordDate, setSelectedRecordDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [gradingEmployeeId, setGradingEmployeeId] = useState(null);
  const [gradingScores, setGradingScores] = useState({});
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [dailyConfig, setDailyConfig] = useState({ graderRoles: [] });

  const [incidents, setIncidents] = useState([]);
  const [isAddingIncident, setIsAddingIncident] = useState(false);
  const [editIncidentData, setEditIncidentData] = useState({
    empId: '',
    title: '',
    description: '',
  });
  const [editingIncidentId, setEditingIncidentId] = useState(null);
  const [deletingIncidentId, setDeletingIncidentId] = useState(null);
  const [reviewModal, setReviewModal] = useState({
    show: false,
    incident: null,
    text: '',
  });
  const [activeIncidentStoreFilter, setActiveIncidentStoreFilter] =
    useState('all');
  const [activeExamStoreFilter, setActiveExamStoreFilter] = useState('all');

  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);

  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [editEmployeeData, setEditEmployeeData] = useState({});
  const [deletingEmployeeId, setDeletingEmployeeId] = useState(null);
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [newEmployeeData, setNewEmployeeData] = useState({
    name: '',
    store: '',
    role: '',
    password: '',
  });

  const [currentAnswers, setCurrentAnswers] = useState({});
  const [proctorModal, setProctorModal] = useState({
    show: false,
    examId: null,
    proctorName: '',
  });
  const [proctorReviewModal, setProctorReviewModal] = useState({
    show: false,
    examId: null,
    proctorName: '',
  });

  const [isAddingStore, setIsAddingStore] = useState(false);
  const [newStoreName, setNewStoreName] = useState('');
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [editStoreName, setEditStoreName] = useState('');
  const [deletingStoreId, setDeletingStoreId] = useState(null);

  const [draggedCatId, setDraggedCatId] = useState(null);
  const [draggedStoreId, setDraggedStoreId] = useState(null);
  const [draggedExamId, setDraggedExamId] = useState(null);

  // 後台人員卡片的切換 Tab 控制
  const [empTabs, setEmpTabs] = useState({});
  // 後台編輯個性特徵的暫存區
  const [editPersonalityObj, setEditPersonalityObj] = useState({});

  // 紀錄目前正在「補評分」的員工 ID 與資料
  const [supEmpId, setSupEmpId] = useState(null);
  const [supDate, setSupDate] = useState('');
  const [supScores, setSupScores] = useState({});

  useEffect(() => {
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.setAttribute('name', 'viewport');
      document.head.appendChild(viewportMeta);
    }
    viewportMeta.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
    );
  }, []);

  useEffect(() => {
    const unsubStores = onSnapshot(collection(db, 'stores'), (snap) =>
      setStores(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort(
            (a, b) =>
              (a.order !== undefined ? a.order : a.createdAt) -
              (b.order !== undefined ? b.order : b.createdAt)
          )
      )
    );
    const unsubExams = onSnapshot(collection(db, 'exams'), (snap) =>
      setExams(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort(
            (a, b) =>
              (a.order !== undefined ? a.order : a.createdAt) -
              (b.order !== undefined ? b.order : b.createdAt)
          )
      )
    );
    const unsubCats = onSnapshot(collection(db, 'examCategories'), (snap) =>
      setCategories(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort(
            (a, b) =>
              (a.order !== undefined ? a.order : a.createdAt) -
              (b.order !== undefined ? b.order : b.createdAt)
          )
      )
    );
    const unsubEmp = onSnapshot(collection(db, 'employees'), (snap) =>
      setEmployees(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubPending = onSnapshot(collection(db, 'pendingAccounts'), (snap) =>
      setPendingAccounts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubDailyItems = onSnapshot(collection(db, 'dailyItems'), (snap) =>
      setDailyItems(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => a.createdAt - b.createdAt)
      )
    );
    const unsubIncidents = onSnapshot(collection(db, 'incidents'), (snap) =>
      setIncidents(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => b.createdAt - a.createdAt)
      )
    );
    const unsubDailyConfig = onSnapshot(
      doc(db, 'settings', 'dailyConfig'),
      (snap) => {
        if (snap.exists()) setDailyConfig(snap.data());
        else setDailyConfig({ graderRoles: [] });
      }
    );

    return () => {
      unsubStores();
      unsubExams();
      unsubCats();
      unsubEmp();
      unsubPending();
      unsubDailyItems();
      unsubIncidents();
      unsubDailyConfig();
    };
  }, []);

  useEffect(() => {
    if (categories.length > 0 && !activeCategoryId)
      setActiveCategoryId(categories[0].id);
  }, [categories, activeCategoryId]);

  const canEdit = currentUserRole === 'super_admin';
  const currentUserData = employees.find((e) => e.name === currentUserName);
  const isGrader =
    canEdit || (dailyConfig.graderRoles || []).includes(currentUserRole);

  const handleRecordsTabClick = () => {
    setActiveTab('records');
    if (canEdit) setRecordTab('review');
    else if (isGrader) setRecordTab('grade');
    else setRecordTab('mine');
  };

  let pendingRetests = [];
  if (canEdit) {
    employees.forEach((emp) => {
      if (emp.examRecords) {
        Object.entries(emp.examRecords).forEach(([examId, record]) => {
          if (record && typeof record === 'object' && record.retestRequested) {
            pendingRetests.push({
              empId: emp.id,
              empName: emp.name,
              store: emp.store,
              examId: examId,
              examTitle: record.title || '未知考試',
              timestamp: record.timestamp,
            });
          }
        });
      }
    });
  }
  const totalAdminNotifications =
    pendingAccounts.length + pendingRetests.length;

  useEffect(() => {
    if (
      isAuthenticated &&
      canEdit &&
      totalAdminNotifications > 0 &&
      !hasShownLoginNotice
    ) {
      setShowNotificationModal(true);
      setHasShownLoginNotice(true);
    }
  }, [isAuthenticated, canEdit, totalAdminNotifications, hasShownLoginNotice]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const target = e.target;
    const formData = new FormData(target);
    const password = authPassword;
    const store = formData.get('store');

    if (authMode === 'register') {
      const name = formData.get('managerName');
      const role = formData.get('jobRole');
      const birthdate = formData.get('birthdate');
      const hireDate = formData.get('hireDate');
      const phone = formData.get('phone');
      const mbti = formData.get('mbti');

      if (
        !store ||
        !name ||
        !role ||
        !password ||
        !birthdate ||
        !hireDate ||
        !phone ||
        !mbti
      ) {
        showToast('請完整填寫所有必填欄位！');
        setAuthError('請填寫完整資料');
        return;
      }

      if (
        employees.some((emp) => emp.password === password) ||
        pendingAccounts.some((pa) => pa.password === password)
      ) {
        showToast('此密碼已被使用，請更換其他密碼！');
        setAuthError('此密碼已有人使用，請更換');
        return;
      }

      setIsCheckingGPS(true);
      let avatarUrl = '';
      if (regAvatarFile) {
        showToast('上傳大頭照中...');
        try {
          const storageRef = ref(storage, `avatars/pending_${Date.now()}`);
          await uploadBytes(storageRef, regAvatarFile);
          avatarUrl = await getDownloadURL(storageRef);
        } catch (err) {
          console.error('照片上傳失敗:', err);
          showToast('照片上傳失敗，仍會送出基本資料');
        }
      }

      try {
        await addDoc(collection(db, 'pendingAccounts'), {
          name: String(name).trim(),
          store: String(store),
          requestedRole: String(role),
          password: password,
          birthdate: String(birthdate),
          hireDate: String(hireDate),
          phone: String(phone).trim(),
          mbti: String(mbti),
          avatarUrl: avatarUrl,
          date: new Date().toISOString().split('T')[0],
          createdAt: Date.now(),
        });
        showToast('帳號密碼申請已送出！請等待總部核准。');
        setAuthMode('login');
        setAuthPassword('');
        setAuthError('');
        setRegAvatarFile(null);
        setRegAvatarPreview(null);
        target.reset(); // 清除表單
      } catch (error) {
        console.error('註冊失敗:', error);
        showToast(
          '註冊失敗：' + (error.message || '請檢查網路連線或系統權限！')
        );
      } finally {
        setIsCheckingGPS(false);
      }
    } else {
      const matchedUser = employees.find(
        (emp) => emp.store === store && emp.password === password
      );
      if (matchedUser) {
        const userStore = stores.find((s) => s.name === store);
        if (userStore && userStore.lat && userStore.lng) {
          setIsCheckingGPS(true);
          showToast('正在驗證您的 GPS 定位，請稍候...');
          if (!navigator.geolocation) {
            setIsCheckingGPS(false);
            showToast('您的裝置不支援 GPS 定位，無法登入。');
            setAuthError('裝置不支援 GPS');
            return;
          }
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setIsCheckingGPS(false);
              const dist = getDistanceFromLatLonInM(
                position.coords.latitude,
                position.coords.longitude,
                userStore.lat,
                userStore.lng
              );
              if (dist > 100) {
                showToast(
                  `登入失敗！您距離門店約 ${Math.round(
                    dist
                  )} 公尺 (不可超過 100m)。`
                );
                setAuthError('不在門店範圍內，無法登入');
              } else {
                setIsAuthenticated(true);
                setCurrentUserRole(matchedUser.role);
                setCurrentUserName(matchedUser.name);
                setAuthPassword('');
                setAuthError('');
              }
            },
            (error) => {
              setIsCheckingGPS(false);
              showToast('無法取得定位，請確認已開啟手機及瀏覽器的定位權限！');
              setAuthError('請允許定位權限');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
          );
        } else {
          setIsAuthenticated(true);
          setCurrentUserRole(matchedUser.role);
          setCurrentUserName(matchedUser.name);
          setAuthPassword('');
          setAuthError('');
        }
      } else {
        if (
          pendingAccounts.some(
            (pa) => pa.store === store && pa.password === password
          )
        ) {
          showToast('登入失敗！此帳號尚未開通。');
          setAuthError('此帳號尚未開通');
        } else {
          showToast('登入失敗！查無此門店或密碼錯誤。');
          setAuthError('密碼錯誤，請重新輸入');
        }
      }
    }
  }

  async function handleAvatarUpload(empId, e, isEditMode = false) {
    const file = e.target.files[0];
    if (!file) return;
    showToast('上傳大頭照中...');
    try {
      const storageRef = ref(storage, `avatars/${empId}_${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      if (isEditMode) {
        setEditEmployeeData({ ...editEmployeeData, avatarUrl: url });
      } else {
        await updateDoc(doc(db, 'employees', empId), { avatarUrl: url });
      }
      showToast('大頭照更新成功！');
    } catch (err) {
      showToast('上傳失敗：' + (err.message || '請檢查權限設定！'));
    } finally {
      e.target.value = null;
    }
  }

  function startEditEmployee(emp) {
    setEditingEmployeeId(emp.id);
    setEditEmployeeData({
      name: emp.name,
      store: emp.store,
      role: emp.role,
      password: emp.password || '',
      birthdate: emp.birthdate || '',
      hireDate: emp.hireDate || '',
      phone: emp.phone || '',
      mbti: emp.mbti || '',
      avatarUrl: emp.avatarUrl || '',
    });
  }

  async function saveEditEmployee(id) {
    if (
      !editEmployeeData.name.trim() ||
      (editEmployeeData.password && editEmployeeData.password.length !== 6)
    ) {
      showToast('資料格式不完整或密碼不為 6 碼！');
      return;
    }
    try {
      await updateDoc(doc(db, 'employees', id), editEmployeeData);
      setEditingEmployeeId(null);
      showToast('人員資料已成功更新！');
    } catch (error) {
      showToast('更新失敗，請檢查網路連線。');
    }
  }

  async function saveNewEmployee() {
    if (
      !newEmployeeData.name.trim() ||
      newEmployeeData.password.length !== 6 ||
      !newEmployeeData.store ||
      !newEmployeeData.role
    ) {
      showToast('請填寫完整資料，且密碼必須為 6 碼數字！');
      return;
    }
    if (
      employees.some((emp) => emp.password === newEmployeeData.password) ||
      pendingAccounts.some((pa) => pa.password === newEmployeeData.password)
    ) {
      showToast('此密碼已被使用，請更換其他密碼！');
      return;
    }
    await addDoc(collection(db, 'employees'), {
      name: newEmployeeData.name.trim(),
      store: newEmployeeData.store,
      role: newEmployeeData.role,
      password: newEmployeeData.password,
      examRecords: {},
      dailyRecords: {},
      createdAt: Date.now(),
    });
    setIsAddingEmployee(false);
    setNewEmployeeData({ name: '', store: '', role: '', password: '' });
    showToast('人員新增成功！');
  }

  const handleCategoryDrop = async (targetId) => {
    if (!draggedCatId || draggedCatId === targetId) return;
    const draggedIdx = categories.findIndex((c) => c.id === draggedCatId);
    const targetIdx = categories.findIndex((c) => c.id === targetId);
    const newCategories = [...categories];
    const [moved] = newCategories.splice(draggedIdx, 1);
    newCategories.splice(targetIdx, 0, moved);
    for (let i = 0; i < newCategories.length; i++)
      await updateDoc(doc(db, 'examCategories', newCategories[i].id), {
        order: i,
      });
    setDraggedCatId(null);
  };

  const handleStoreDrop = async (targetId) => {
    if (!draggedStoreId || draggedStoreId === targetId) return;
    const draggedIdx = stores.findIndex((s) => s.id === draggedStoreId);
    const targetIdx = stores.findIndex((s) => s.id === targetId);
    const newStores = [...stores];
    const [moved] = newStores.splice(draggedIdx, 1);
    newStores.splice(targetIdx, 0, moved);
    for (let i = 0; i < newStores.length; i++)
      await updateDoc(doc(db, 'stores', newStores[i].id), { order: i });
    setDraggedStoreId(null);
  };

  const handleExamDrop = async (targetId) => {
    if (!draggedExamId || draggedExamId === targetId) return;
    const draggedIdx = activeExams.findIndex((e) => e.id === draggedExamId);
    const targetIdx = activeExams.findIndex((e) => e.id === targetId);
    if (draggedIdx === -1 || targetIdx === -1) return;
    const newExams = [...activeExams];
    const [moved] = newExams.splice(draggedIdx, 1);
    newExams.splice(targetIdx, 0, moved);
    for (let i = 0; i < newExams.length; i++)
      await updateDoc(doc(db, 'exams', newExams[i].id), { order: i });
    setDraggedExamId(null);
  };

  let missingGradesCount = 0;
  let pendingApprovalsCount = 0;
  if (isGrader || canEdit) {
    const gradeTargetEmps = canEdit
      ? employees
      : employees.filter((e) => e.store === currentUserData?.store);
    gradeTargetEmps.forEach((emp) => {
      const applicableItems = dailyItems.filter((item) =>
        (item.targetRoles || []).includes(emp.role)
      );
      const dateRecords = emp.dailyRecords?.[selectedRecordDate] || {};
      const sc = dateRecords.scores || dateRecords;
      const hasApplicable = applicableItems.length > 0;
      const isCompletedToday =
        hasApplicable &&
        applicableItems.every((item) => sc[item.id] !== undefined);
      if (hasApplicable && !isCompletedToday) missingGradesCount++;

      if (canEdit) {
        Object.values(emp.dailyRecords || {}).forEach((rec) => {
          if (rec.status === 'pending') pendingApprovalsCount++;
        });
      }
    });
  }
  const recordsBadgeCount = canEdit
    ? missingGradesCount + pendingApprovalsCount
    : isGrader
    ? missingGradesCount
    : 0;

  let isPreviousPassed = true;
  const enrichedCategories = categories.map((cat, idx) => {
    const catExams = exams.filter(
      (e) => e.categoryId === cat.id || (!e.categoryId && idx === 0)
    );
    let passedCount = 0;
    catExams.forEach((exam) => {
      const record = currentUserData?.examRecords?.[exam.id];
      if (
        record === 'passed' ||
        (record && typeof record === 'object' && record.status === 'passed')
      )
        passedCount++;
    });
    const total = catExams.length;
    const score = total > 0 ? Math.round((passedCount / total) * 100) : 100;
    const isPassed = total === 0 || passedCount === total;
    const isUnlocked = canEdit || isPreviousPassed;
    isPreviousPassed = isPassed;
    return {
      ...cat,
      progress: { total, passed: passedCount, score, isPassed },
      isUnlocked,
    };
  });

  const activeCategoryData =
    enrichedCategories.find((c) => c.id === activeCategoryId) || null;
  const activeExams = exams.filter(
    (e) =>
      e.categoryId === activeCategoryId ||
      (!e.categoryId && enrichedCategories[0]?.id === activeCategoryId)
  );

  const handleAnswerChange = (examId, value) =>
    setCurrentAnswers((prev) => ({ ...prev, [examId]: value }));

  const submitAnswer = async (exam) => {
    if (!currentUserData) return;
    if (!canEdit && !selectedProctor) {
      showToast('請先在上方選擇本場考官！');
      return;
    }
    let status = 'failed';
    const userAnswer = currentAnswers[exam.id];

    if (exam.type === 'tf' || exam.type === 'mc') {
      if (userAnswer === exam.correctAnswer) status = 'passed';
    } else if (exam.type === 'fill') {
      if (
        userAnswer?.trim().toLowerCase() ===
        String(exam.correctAnswer || '')
          .trim()
          .toLowerCase()
      ) {
        status = 'passed';
      }
    } else if (exam.type === 'essay') {
      status = 'pending_proctor';
    }

    const newRecords = currentUserData.examRecords
      ? { ...currentUserData.examRecords }
      : {};
    const prevMistakes = newRecords[exam.id]?.mistakes || 0;
    const newMistakes = status === 'failed' ? prevMistakes + 1 : prevMistakes;

    newRecords[exam.id] = {
      ...(typeof newRecords[exam.id] === 'object' ? newRecords[exam.id] : {}),
      status,
      timestamp: Date.now(),
      title: exam.title,
      mistakes: newMistakes,
      approver: selectedProctor,
    };

    if (exam.type === 'essay') {
      newRecords[exam.id].userAnswer = userAnswer || '';
    }

    await updateDoc(doc(db, 'employees', currentUserData.id), {
      examRecords: newRecords,
    });

    if (status === 'passed') showToast(' 答對了！已記錄通過。');
    else if (status === 'pending_proctor')
      showToast(' 已送出作答，請等待考官審核。');
    else showToast(' 答錯了！請再接再厲。');

    setCurrentAnswers((prev) => {
      const n = { ...prev };
      delete n[exam.id];
      return n;
    });
  };

  const submitProctorSignoff = async () => {
    if (!currentUserData || !proctorModal.proctorName.trim()) return;
    const exam = exams.find((e) => e.id === proctorModal.examId);
    if (!exam) return;
    const newRecords = currentUserData.examRecords
      ? { ...currentUserData.examRecords }
      : {};
    const prevMistakes = newRecords[exam.id]?.mistakes || 0;
    newRecords[exam.id] = {
      ...(typeof newRecords[exam.id] === 'object' ? newRecords[exam.id] : {}),
      status: 'passed',
      approver: proctorModal.proctorName,
      timestamp: Date.now(),
      title: exam.title,
      mistakes: prevMistakes,
    };
    await updateDoc(doc(db, 'employees', currentUserData.id), {
      examRecords: newRecords,
    });
    showToast(`已由 ${String(proctorModal.proctorName)} 考官核准通過！`);
    setProctorModal({ show: false, examId: null, proctorName: '' });
  };

  const isProfileTabAdmin = canEdit;
  const baseEmployees = isProfileTabAdmin
    ? employees
    : employees.filter((e) => e.name === currentUserName);

  const filteredDisplayEmployees = baseEmployees.filter((emp) => {
    if (!isProfileTabAdmin) return true;
    const matchStore =
      activeStoreFilter === 'all' || emp.store === activeStoreFilter;
    const matchSearch =
      emp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.store?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStore && matchSearch;
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex flex-col justify-center items-center px-4 py-10 font-sans relative overflow-hidden">
        <style>{customStyles}</style>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#D85E38] rounded-full blur-[120px] opacity-20 pointer-events-none"></div>

        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-[40px] shadow-[0_20px_60px_-10px_rgba(0,0,0,0.6)] relative animate-in fade-in duration-500 border border-white/10 z-10">
          <div
            onClick={() => setShowSecretModal(true)}
            className="w-16 h-16 sm:w-20 sm:h-20 bg-[#FCEEEA] rounded-full mx-auto mb-6 flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
          >
            <ShieldCheck c="w-8 h-8 sm:w-10 sm:h-10 text-[#D85E38]" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-center text-[#1A1A1A] mb-2 tracking-tight">
            {authMode === 'login' ? '評分日誌' : '申請帳號'}
          </h1>
          <p className="text-center text-gray-400 text-xs tracking-widest mb-8 font-medium">
            {authMode === 'login'
              ? '請輸入管理資訊以進入'
              : '請填寫申請資料，等待總部審核'}
          </p>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div className="flex flex-col items-center mb-4">
                <label className="relative w-20 h-20 rounded-full bg-[#F0F2F5] flex items-center justify-center overflow-hidden cursor-pointer group shadow-sm border-2 border-white">
                  {regAvatarPreview ? (
                    <img
                      src={regAvatarPreview}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera c="w-8 h-8 text-gray-400" />
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-[10px] font-bold">
                      上傳照片
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setRegAvatarFile(file);
                        setRegAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </label>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                {authMode === 'login' ? '登入門店' : '申請門店'}
              </label>
              <div className="relative">
                <select
                  name="store"
                  required
                  defaultValue=""
                  className="w-full p-4 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 appearance-none text-sm sm:text-base border-none"
                >
                  <option value="" disabled>
                    請選擇門店...
                  </option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.name}>
                      {String(s.name)}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400">
                  <ChevronRight c="w-4 h-4" />
                </div>
              </div>
            </div>

            {authMode === 'register' && (
              <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                      申請職位
                    </label>
                    <div className="relative">
                      <select
                        name="jobRole"
                        required
                        defaultValue=""
                        className="w-full p-3.5 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 appearance-none text-xs border-none"
                      >
                        <option value="" disabled>
                          請選擇...
                        </option>
                        {jobRoles.map((role) => (
                          <option key={role} value={role}>
                            {String(role)}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                        <ChevronRight c="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                      真實姓名
                    </label>
                    <input
                      type="text"
                      name="managerName"
                      required
                      className="w-full p-3.5 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-xs border-none"
                      placeholder="輸入姓名"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                      出生年月日
                    </label>
                    <input
                      type="date"
                      name="birthdate"
                      required
                      className="w-full px-3 py-3.5 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-xs border-none"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                      到職日
                    </label>
                    <input
                      type="date"
                      name="hireDate"
                      required
                      className="w-full px-3 py-3.5 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-xs border-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                      聯絡電話
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      className="w-full p-3.5 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-xs border-none"
                      placeholder="09XX"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 mb-1.5 ml-1">
                      人格特質
                    </label>
                    <div className="relative">
                      <select
                        name="mbti"
                        required
                        defaultValue=""
                        className="w-full p-3.5 bg-[#F0F2F5] rounded-[20px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 appearance-none text-xs border-none"
                      >
                        <option value="" disabled>
                          請選擇...
                        </option>
                        <option value="E">E型 (外向)</option>
                        <option value="I">I型 (內向)</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                        <ChevronRight c="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label
                className={`block text-[11px] font-bold mb-1.5 ml-1 transition-colors ${
                  authError ? 'text-red-500' : 'text-gray-400'
                }`}
              >
                {authMode === 'login' ? '管理密碼' : '設定密碼'}
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                maxLength={6}
                value={authPassword}
                onChange={(e) => {
                  setAuthError('');
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 6) setAuthPassword(val);
                }}
                inputMode="numeric"
                pattern="[0-9]*"
                className={`w-full p-4 rounded-[20px] font-bold text-gray-700 outline-none tracking-widest transition-all duration-300 text-sm sm:text-base border-none ${
                  authError
                    ? 'bg-red-50 focus:ring-2 focus:ring-red-400'
                    : 'bg-[#F0F2F5] focus:ring-2 focus:ring-[#D85E38]/50'
                }`}
                placeholder={
                  authMode === 'login' ? '輸入6碼密碼' : '設定6碼密碼'
                }
              />
              {authError && (
                <p className="text-red-500 text-[10px] font-bold mt-2 ml-2 flex items-center animate-in slide-in-from-top-1">
                  <XCircle c="w-3 h-3 mr-1" />
                  {String(authError)}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isCheckingGPS}
              className={`w-full bg-[#D85E38] text-white py-4 rounded-full font-bold shadow-[0_8px_20px_rgba(216,94,56,0.3)] transition-all mt-4 tracking-widest ${
                isCheckingGPS
                  ? 'opacity-70 cursor-not-allowed'
                  : 'hover:bg-[#C25330] hover:shadow-[0_10px_25px_rgba(216,94,56,0.4)] hover:-translate-y-0.5'
              }`}
            >
              {isCheckingGPS
                ? '處理中...'
                : authMode === 'login'
                ? '進入系統'
                : '送出申請'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setAuthPassword('');
                setAuthError('');
              }}
              className="text-gray-400 font-bold text-xs tracking-widest hover:text-[#D85E38] transition-colors"
            >
              {authMode === 'login'
                ? '尚未開通？申請帳號'
                : '已有帳號？返回登入'}
            </button>
          </div>

          {showSecretModal && (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-6 z-50">
              <div className="bg-[#242424] p-8 rounded-[32px] w-full max-w-sm text-center shadow-2xl animate-in zoom-in-95 duration-200 border border-white/10">
                <div className="w-14 h-14 bg-white/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <ShieldCheck c="w-6 h-6 text-[#D85E38]" />
                </div>
                <h3 className="font-black text-xl mb-1 text-white">總部登入</h3>
                <p className="text-[10px] text-gray-400 mb-6 font-bold tracking-widest">
                  SUPER ADMIN
                </p>
                <input
                  type="password"
                  autoFocus
                  value={secretPwd}
                  onChange={(e) =>
                    setSecretPwd(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  className="w-full p-4 bg-white/5 rounded-[20px] mb-6 text-center tracking-widest outline-none focus:ring-2 focus:ring-[#D85E38] font-bold text-white border-none"
                  placeholder="輸入密碼"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowSecretModal(false);
                      setSecretPwd('');
                    }}
                    className="flex-1 py-3.5 bg-white/10 text-white rounded-full font-bold text-gray-300 hover:bg-white/20 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      if (secretPwd === '0204') {
                        setIsAuthenticated(true);
                        setCurrentUserRole('super_admin');
                        setCurrentUserName('總部管理員');
                        setShowSecretModal(false);
                        setAuthMode('login');
                        setSecretPwd('');
                      } else {
                        showToast('密碼錯誤！');
                        setSecretPwd('');
                      }
                    }}
                    className="flex-1 py-3.5 bg-[#D85E38] text-white rounded-full font-bold hover:bg-[#C25330] transition-colors shadow-lg shadow-[#D85E38]/20"
                  >
                    登入
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen h-[100dvh] bg-[#1A1A1A] flex justify-center font-sans overflow-hidden">
      <style>{customStyles}</style>

      {/* 系統通知彈出視窗 */}
      {showNotificationModal && canEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-[32px] w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col border-none">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-xl text-[#1A1A1A] flex items-center">
                <Bell c="w-6 h-6 mr-2 text-[#D85E38]" /> 系統通知
              </h3>
              <button
                onClick={() => setShowNotificationModal(false)}
                className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full transition-colors"
              >
                <XCircle c="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 space-y-4 pr-2 hide-scrollbar">
              {pendingAccounts.length > 0 && (
                <div
                  onClick={() => {
                    setShowNotificationModal(false);
                    setActiveTab('pending');
                  }}
                  className="bg-[#F0F2F5] p-5 rounded-[24px] border-none soft-shadow cursor-pointer hover:bg-[#E3E5E8] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-[#FCEEEA] p-2.5 rounded-full">
                        <User c="w-5 h-5 text-[#D85E38]" />
                      </div>
                      <div>
                        <h4 className="font-bold text-[#1A1A1A] text-sm">
                          新進人員審核
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          有 {pendingAccounts.length} 筆新帳號等待開通
                        </p>
                      </div>
                    </div>
                    <ChevronRight c="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              )}
              {pendingRetests.length > 0 && (
                <div
                  onClick={() => {
                    setShowNotificationModal(false);
                    setActiveTab('profile');
                  }}
                  className="bg-[#F0F2F5] p-5 rounded-[24px] border-none soft-shadow cursor-pointer hover:bg-[#E3E5E8] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-orange-100 p-2.5 rounded-full">
                        <RefreshCw c="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-[#1A1A1A] text-sm">
                          重新測驗申請
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          有 {pendingRetests.length} 筆重測申請等待處理
                        </p>
                      </div>
                    </div>
                    <ChevronRight c="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              )}
              {pendingAccounts.length === 0 && pendingRetests.length === 0 && (
                <div className="text-center py-10 bg-[#F0F2F5] rounded-[24px]">
                  <CheckCircle2 c="w-10 h-10 text-[#2F7E5B] mx-auto mb-3 opacity-50" />
                  <p className="text-gray-400 text-sm font-bold">
                    目前沒有新的系統通知
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GPS 設定彈出視窗 */}
      {showGpsModal && canEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-[32px] w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col border-none">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-xl text-[#1A1A1A] flex items-center">
                <MapPin c="w-6 h-6 mr-2 text-[#D85E38]" /> GPS 定位設定
              </h3>
              <button
                onClick={() => setShowGpsModal(false)}
                className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full transition-colors"
              >
                <XCircle c="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-4 font-bold leading-relaxed px-2">
              設定後，該門店員工登入時須距離此座標 100
              公尺內。未設定座標的門店將不受限制。
            </p>
            <div className="overflow-y-auto flex-1 space-y-4 pr-2 hide-scrollbar">
              {stores.map((store) => (
                <div
                  key={store.id}
                  className="bg-[#F0F2F5] p-5 rounded-[24px] border-none soft-shadow"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-[#1A1A1A] text-sm">
                      {String(store.name)}
                    </h4>
                    <button
                      onClick={() => {
                        if (!navigator.geolocation) {
                          showToast('您的裝置不支援定位功能');
                          return;
                        }
                        showToast('定位中...');
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            updateDoc(doc(db, 'stores', store.id), {
                              lat: pos.coords.latitude,
                              lng: pos.coords.longitude,
                            });
                            showToast(`${String(store.name)} 座標已更新！`);
                          },
                          (err) =>
                            showToast('無法取得定位，請確認權限是否開啟'),
                          {
                            enableHighAccuracy: true,
                            timeout: 10000,
                            maximumAge: 0,
                          }
                        );
                      }}
                      className="text-[10px] bg-white text-[#D85E38] border border-[#FCEEEA] px-3 py-1.5 rounded-full font-bold hover:bg-[#FCEEEA] transition-colors shadow-sm"
                    >
                      抓取目前位置
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold block mb-1.5 ml-1">
                        緯度 (Lat)
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={store.lat || ''}
                        onChange={(e) =>
                          updateDoc(doc(db, 'stores', store.id), {
                            lat: parseFloat(e.target.value) || null,
                          })
                        }
                        className="w-full p-3 bg-white rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#D85E38]/30 border-none shadow-sm"
                        placeholder="未設定"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 font-bold block mb-1.5 ml-1">
                        經度 (Lng)
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={store.lng || ''}
                        onChange={(e) =>
                          updateDoc(doc(db, 'stores', store.id), {
                            lng: parseFloat(e.target.value) || null,
                          })
                        }
                        className="w-full p-3 bg-white rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#D85E38]/30 border-none shadow-sm"
                        placeholder="未設定"
                      />
                    </div>
                  </div>
                  {store.lat && store.lng && (
                    <div className="mt-4 text-[10px] text-[#2F7E5B] bg-[#F1F8F5] p-2 rounded-lg font-bold flex items-center justify-center">
                      <CheckCircle2 c="w-3 h-3 mr-1" /> 已啟用距離防護 (100m內)
                    </div>
                  )}
                </div>
              ))}
              {stores.length === 0 && (
                <p className="text-center text-gray-400 text-xs py-8 font-bold bg-[#F0F2F5] rounded-[24px]">
                  目前無門店資料，請先新增門店
                </p>
              )}
            </div>
            <div className="pt-4 mt-2">
              <button
                onClick={() => setShowGpsModal(false)}
                className="w-full py-4 bg-[#1A1A1A] text-white rounded-full font-bold shadow-lg active:scale-95 transition-transform"
              >
                完成設定
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-md bg-[#1A1A1A] relative h-full flex flex-col overflow-hidden sm:border-x border-[#333]">
        <header className="bg-transparent pt-10 pb-6 px-6 flex justify-between items-center z-20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-[#D85E38] p-2.5 rounded-full text-white shadow-lg shadow-[#D85E38]/30">
              <Store c="w-5 h-5" />
            </div>
            <h1 className="font-black text-white tracking-tight text-2xl">
              評分日誌
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                onClick={() => setShowGpsModal(true)}
                className="bg-white/10 p-2.5 rounded-full text-gray-300 hover:text-white hover:bg-white/20 transition-all border border-white/5"
                title="GPS 定位設定"
              >
                <Settings c="w-4 h-4" />
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => setShowNotificationModal(true)}
                className="relative bg-white/10 p-2.5 rounded-full hover:bg-white/20 transition-all group cursor-pointer border border-white/5"
                title="系統通知"
              >
                <Bell
                  c={`w-4 h-4 text-gray-300 group-hover:text-white ${
                    totalAdminNotifications > 0 ? 'text-white' : ''
                  }`}
                />
                {totalAdminNotifications > 0 && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[#D85E38] rounded-full border-2 border-[#1A1A1A]"></span>
                )}
              </button>
            )}
            <button
              onClick={() => {
                setIsAuthenticated(false);
                setAuthPassword('');
                setHasShownLoginNotice(false);
              }}
              className="bg-white/10 p-2.5 rounded-full text-gray-400 hover:text-red-400 hover:bg-white/20 transition-all border border-white/5"
              title="登出"
            >
              <LogOut c="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="bg-[#F5F6F8] flex-1 w-full rounded-t-[40px] flex flex-col overflow-hidden relative z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.3)]">
          <main className="flex-1 overflow-y-auto px-5 pt-8 pb-6 relative z-0 hide-scrollbar">
            {/* 新進人員審核 (僅後台可見) */}
            {activeTab === 'pending' && canEdit && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <div className="flex items-center gap-3 mb-6 mt-2">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="p-2 bg-white rounded-full soft-shadow text-gray-500 hover:text-[#1A1A1A] transition-colors border-none"
                  >
                    <ChevronLeft c="w-5 h-5" />
                  </button>
                  <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight">
                    新進人員審核
                    <span className="text-[#D85E38] ml-2">
                      {pendingAccounts.length}
                    </span>
                  </h2>
                </div>
                {pendingAccounts.length === 0 ? (
                  <div className="bg-white p-10 rounded-[32px] soft-shadow text-center flex flex-col items-center border-none">
                    <div className="w-16 h-16 bg-[#F1F8F5] rounded-full flex items-center justify-center mb-4">
                      <CheckCircle2 c="w-8 h-8 text-[#2F7E5B]" />
                    </div>
                    <p className="text-sm font-bold text-gray-500">
                      目前所有人員皆已審核完畢
                    </p>
                    <button
                      onClick={() => setActiveTab('profile')}
                      className="mt-6 bg-[#F0F2F5] text-gray-600 px-6 py-2.5 rounded-full text-xs font-bold hover:bg-[#E3E5E8] transition-colors"
                    >
                      返回
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingAccounts.map((pa) => (
                      <div
                        key={pa.id}
                        className="p-6 bg-white rounded-[28px] soft-shadow relative overflow-hidden border-none"
                      >
                        <div className="flex justify-between items-start mb-5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-[#F0F2F5] rounded-full flex items-center justify-center overflow-hidden shrink-0">
                              {pa.avatarUrl ? (
                                <img
                                  src={pa.avatarUrl}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <User c="w-6 h-6 text-gray-400" />
                              )}
                            </div>
                            <div>
                              <h4 className="font-black text-[#1A1A1A] text-lg">
                                {String(pa.name)}
                              </h4>
                              <p className="text-[11px] text-gray-400 font-bold mt-1 tracking-widest">
                                {String(pa.store)}{' '}
                                <span className="text-[#D85E38]">
                                  {String(pa.requestedRole)}
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={async () => {
                              await deleteDoc(
                                doc(db, 'pendingAccounts', pa.id)
                              );
                              await addDoc(collection(db, 'employees'), {
                                name: pa.name,
                                role: pa.requestedRole,
                                store: pa.store,
                                password: pa.password || '',
                                birthdate: pa.birthdate || '',
                                hireDate: pa.hireDate || '',
                                phone: pa.phone || '',
                                mbti: pa.mbti || '',
                                avatarUrl: pa.avatarUrl || '',
                                examRecords: {},
                                createdAt: Date.now(),
                              });
                              showToast('已加入名單！');
                              if (pendingAccounts.length === 1)
                                setActiveTab('profile');
                            }}
                            className="flex-1 bg-[#1A1A1A] text-white py-3.5 rounded-full text-sm font-bold shadow-lg hover:bg-black active:scale-95 transition-all"
                          >
                            核准開通
                          </button>
                          <button
                            onClick={async () => {
                              await deleteDoc(
                                doc(db, 'pendingAccounts', pa.id)
                              );
                              if (pendingAccounts.length === 1)
                                setActiveTab('profile');
                            }}
                            className="bg-[#F0F2F5] text-gray-500 px-6 py-3.5 rounded-full text-sm font-bold hover:bg-gray-300 transition-colors"
                          >
                            拒絕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* --- 平時紀錄 (Daily Records) --- */}
            {activeTab === 'records' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="mb-4 px-1 mt-2 flex justify-between items-end">
                  <h2 className="font-black text-[#1A1A1A] text-3xl tracking-tight">
                    {canEdit
                      ? '平時紀錄審核'
                      : isGrader
                      ? '平時紀錄管理'
                      : '我的平時紀錄'}
                    <span className="text-[#D85E38]">.</span>
                  </h2>
                </div>

                <div className="flex bg-[#F0F2F5] p-1.5 rounded-2xl mb-4 overflow-x-auto hide-scrollbar shrink-0">
                  {canEdit && (
                    <button
                      onClick={() => setRecordTab('review')}
                      className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                        recordTab === 'review'
                          ? 'bg-white text-[#D85E38] shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      月結審核
                    </button>
                  )}
                  {isGrader && (
                    <button
                      onClick={() => setRecordTab('grade')}
                      className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                        recordTab === 'grade'
                          ? 'bg-white text-[#D85E38] shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      人員打分
                    </button>
                  )}
                  {canEdit && (
                    <button
                      onClick={() => setRecordTab('settings')}
                      className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                        recordTab === 'settings'
                          ? 'bg-white text-[#D85E38] shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      評分設定
                    </button>
                  )}
                  <button
                    onClick={() => setRecordTab('mine')}
                    className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                      recordTab === 'mine'
                        ? 'bg-white text-[#D85E38] shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    我的紀錄
                  </button>
                </div>

                {recordTab === 'review' && canEdit && (
                  <div className="space-y-5">
                    <div className="bg-white p-5 rounded-[24px] soft-shadow border border-gray-100 flex items-center justify-between">
                      <label className="font-black text-gray-700 flex items-center">
                        <CalendarIcon c="w-5 h-5 mr-2 text-[#D85E38]" />{' '}
                        選擇月份
                      </label>
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="p-2 bg-[#F0F2F5] rounded-xl outline-none font-bold text-sm text-[#1A1A1A] border-none"
                      />
                    </div>

                    {employees.map((emp) => {
                      const monthRecords = Object.entries(
                        emp.dailyRecords || {}
                      )
                        .filter(([date]) => date.startsWith(selectedMonth))
                        .sort((a, b) => b[0].localeCompare(a[0]));

                      let totalScore = 0;
                      let approvedDays = 0;
                      let pendingDays = 0;
                      monthRecords.forEach(([date, data]) => {
                        const status = data.status || 'approved';
                        if (status === 'pending') pendingDays++;
                        else if (status === 'approved') {
                          const scores = data.scores || data;
                          const vals = Object.values(scores).map(Number);
                          if (vals.length > 0) {
                            totalScore +=
                              vals.reduce((a, b) => a + b, 0) / vals.length;
                            approvedDays++;
                          }
                        }
                      });
                      const monthlyAvg =
                        approvedDays > 0
                          ? Math.round(totalScore / approvedDays)
                          : 0;

                      return (
                        <details
                          key={`rev-${emp.id}`}
                          className="bg-white rounded-[24px] soft-shadow border border-gray-100 group mb-4 overflow-hidden"
                        >
                          <summary className="p-5 flex items-center justify-between cursor-pointer outline-none list-none [&::-webkit-details-marker]:hidden hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-[#F0F2F5] rounded-full flex items-center justify-center shrink-0 overflow-hidden">
                                {emp.avatarUrl ? (
                                  <img
                                    src={emp.avatarUrl}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <User c="w-6 h-6 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-black text-[15px] text-[#1A1A1A]">
                                  {String(emp.name)}
                                </p>
                                <p className="text-[10px] font-bold text-gray-400 mt-1">
                                  {String(emp.store)} | {String(emp.role)}
                                </p>
                              </div>
                            </div>
                            <div className="text-right flex flex-col items-end">
                              <p className="text-[10px] text-gray-400 font-bold mb-1">
                                本月總分
                              </p>
                              <p className="font-black text-2xl text-[#D85E38] leading-none">
                                {monthlyAvg} <span className="text-xs">分</span>
                              </p>
                              {pendingDays > 0 && (
                                <span className="text-[9px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full mt-2 font-black animate-pulse">
                                  {pendingDays} 筆待審
                                </span>
                              )}
                            </div>
                          </summary>

                          <div className="p-5 border-t border-gray-100 space-y-4 bg-[#F8FAFC]">
                            {supEmpId === emp.id ? (
                              <div className="bg-white p-5 rounded-[24px] shadow-sm border border-gray-100 animate-in zoom-in-95">
                                <h4 className="font-black text-[#1A1A1A] mb-4 flex items-center text-sm">
                                  <Edit c="w-5 h-5 mr-2 text-[#D85E38]" /> 為{' '}
                                  {String(emp.name)} 補評分
                                </h4>
                                <div className="mb-4">
                                  <label className="text-xs font-bold text-gray-500 mb-1.5 block">
                                    評分日期
                                  </label>
                                  <input
                                    type="date"
                                    value={supDate}
                                    onChange={(e) => setSupDate(e.target.value)}
                                    className="w-full p-3 bg-[#F0F2F5] rounded-xl outline-none text-sm font-bold border-none"
                                  />
                                </div>
                                <div className="space-y-3">
                                  {dailyItems
                                    .filter((i) =>
                                      (i.targetRoles || []).includes(emp.role)
                                    )
                                    .map((item) => (
                                      <div
                                        key={item.id}
                                        className="flex items-center justify-between bg-[#F0F2F5] p-3 rounded-xl"
                                      >
                                        <span className="text-sm font-bold text-gray-700">
                                          {item.title}
                                        </span>
                                        <div className="flex items-center gap-2">
                                          <input
                                            type="number"
                                            placeholder="分數"
                                            value={
                                              supScores[item.id] !== undefined
                                                ? supScores[item.id]
                                                : ''
                                            }
                                            onChange={(e) =>
                                              setSupScores({
                                                ...supScores,
                                                [item.id]:
                                                  e.target.value === ''
                                                    ? ''
                                                    : Number(e.target.value),
                                              })
                                            }
                                            className="w-16 p-2 text-center rounded-lg font-black text-[#D85E38] outline-none border border-gray-200 focus:border-[#D85E38]"
                                          />
                                          <span className="text-xs font-bold text-gray-400">
                                            分
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  {dailyItems.filter((i) =>
                                    (i.targetRoles || []).includes(emp.role)
                                  ).length === 0 && (
                                    <p className="text-xs text-gray-400 text-center py-3 bg-gray-50 rounded-xl">
                                      此職位無適用評分項目
                                    </p>
                                  )}
                                </div>
                                <div className="flex gap-3 mt-5">
                                  <button
                                    onClick={() => {
                                      setSupEmpId(null);
                                      setSupScores({});
                                    }}
                                    className="flex-1 py-3.5 bg-gray-100 text-gray-600 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors"
                                  >
                                    取消
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (!supDate) {
                                        showToast('請選擇日期');
                                        return;
                                      }
                                      const finalScores = { ...supScores };
                                      Object.keys(finalScores).forEach((k) => {
                                        if (finalScores[k] === '')
                                          delete finalScores[k];
                                      });
                                      if (
                                        Object.keys(finalScores).length === 0
                                      ) {
                                        showToast('請輸入至少一項分數！');
                                        return;
                                      }

                                      const newRecs = { ...emp.dailyRecords };
                                      newRecs[supDate] = {
                                        scores: finalScores,
                                        status: 'approved',
                                        gradedBy: currentUserName,
                                        timestamp: Date.now(),
                                      };
                                      await updateDoc(
                                        doc(db, 'employees', emp.id),
                                        { dailyRecords: newRecs }
                                      );
                                      showToast('補評分成功！');
                                      setSupEmpId(null);
                                      setSupScores({});
                                    }}
                                    className="flex-1 py-3.5 bg-[#1A1A1A] text-white rounded-full font-bold text-sm shadow-lg hover:bg-black transition-colors"
                                  >
                                    儲存核准
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                {monthRecords.length === 0 ? (
                                  <div className="text-center py-6 text-gray-400 font-bold text-sm bg-white rounded-[16px] border border-dashed border-gray-200">
                                    本月尚無評分紀錄
                                  </div>
                                ) : (
                                  monthRecords.map(([dateStr, data]) => {
                                    const status = data.status || 'approved';
                                    const scores = data.scores || data;
                                    const dailyTotalScore = Object.values(
                                      scores
                                    ).reduce(
                                      (acc, val) => acc + (Number(val) || 0),
                                      0
                                    );
                                    return (
                                      <div
                                        key={dateStr}
                                        className="bg-white p-5 rounded-[24px] shadow-sm border border-gray-100"
                                      >
                                        <div className="flex justify-between items-center mb-3">
                                          <span className="font-black text-lg text-[#1A1A1A] flex items-center tracking-tight">
                                            <CalendarIcon c="w-5 h-5 mr-2 text-[#D85E38]" />
                                            {dateStr}
                                          </span>
                                          <span
                                            className={`text-[11px] px-3 py-1 rounded-full font-bold ${
                                              status === 'pending'
                                                ? 'bg-orange-100 text-orange-600'
                                                : 'bg-[#F1F8F5] text-[#2F7E5B]'
                                            }`}
                                          >
                                            {status === 'pending'
                                              ? '待審核'
                                              : '已核准'}
                                          </span>
                                        </div>
                                        <div className="flex justify-between items-center bg-[#F0F2F5] px-4 py-3 rounded-xl mb-4 border border-gray-50">
                                          <div className="text-xs text-gray-500 font-bold flex items-center">
                                            <User c="w-4 h-4 mr-1.5 text-gray-400" />
                                            評分人：
                                            <span className="text-[#1A1A1A] ml-1">
                                              {String(
                                                data.gradedBy || '管理員'
                                              )}
                                            </span>
                                          </div>
                                          <div className="text-xs text-gray-500 font-bold flex items-center">
                                            本日總分：
                                            <span className="text-[#D85E38] text-base font-black ml-1.5">
                                              {dailyTotalScore}
                                            </span>{' '}
                                            分
                                          </div>
                                        </div>
                                        <div className="space-y-1.5">
                                          {Object.entries(scores).map(
                                            ([itemId, val]) => {
                                              const item = dailyItems.find(
                                                (i) => i.id === itemId
                                              );
                                              return (
                                                <div
                                                  key={itemId}
                                                  className="flex justify-between items-center text-sm font-bold bg-white px-3 py-2 rounded-[12px]"
                                                >
                                                  <span className="text-gray-600">
                                                    {String(
                                                      item?.title || '未知項目'
                                                    )}
                                                  </span>
                                                  <span className="text-[#1A1A1A] text-sm">
                                                    {String(val)}{' '}
                                                    <span className="text-[10px] text-gray-400 font-bold ml-0.5">
                                                      分
                                                    </span>
                                                  </span>
                                                </div>
                                              );
                                            }
                                          )}
                                        </div>
                                        {status === 'pending' && canEdit && (
                                          <div className="mt-4 flex justify-end">
                                            <button
                                              onClick={async () => {
                                                const newRecs = {
                                                  ...emp.dailyRecords,
                                                };
                                                newRecs[dateStr].status =
                                                  'approved';
                                                await updateDoc(
                                                  doc(db, 'employees', emp.id),
                                                  { dailyRecords: newRecs }
                                                );
                                                showToast('已核准此評分！');
                                              }}
                                              className="bg-[#1A1A1A] hover:bg-black text-white text-xs px-5 py-2.5 rounded-full font-bold shadow-md transition-all active:scale-95"
                                            >
                                              核准此紀錄
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                )}
                                <button
                                  onClick={() => {
                                    setSupEmpId(emp.id);
                                    setSupDate(
                                      new Date().toISOString().split('T')[0]
                                    );
                                    setSupScores({});
                                  }}
                                  className="w-full py-3.5 bg-white border-2 border-dashed border-gray-200 rounded-[16px] text-[#D85E38] font-bold text-sm flex items-center justify-center hover:bg-orange-50 transition-colors"
                                >
                                  <PlusCircle c="w-5 h-5 mr-2" /> 補評分
                                </button>
                              </>
                            )}
                          </div>
                        </details>
                      );
                    })}
                    {employees.every(
                      (emp) =>
                        Object.entries(emp.dailyRecords || {}).filter(
                          ([date]) => date.startsWith(selectedMonth)
                        ).length === 0
                    ) && (
                      <div className="text-center py-10 text-gray-400 font-bold text-sm bg-white rounded-[24px] soft-shadow border border-gray-100">
                        本月尚未有任何平時紀錄
                      </div>
                    )}
                  </div>
                )}

                {canEdit && recordTab === 'settings' && (
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-[24px] soft-shadow border border-gray-100 mb-6 animate-in slide-in-from-bottom-4">
                      <h3 className="font-black text-[#1A1A1A] mb-3 flex items-center text-lg">
                        <Settings c="w-5 h-5 mr-2 text-[#D85E38]" />{' '}
                        評分權限設定
                      </h3>
                      <p className="text-xs text-gray-500 font-bold mb-4 leading-relaxed">
                        請勾選允許進行「人員打分」的職位，設定後該職位登入即可幫門店人員進行平時評分。(總部管理員預設擁有權限)
                      </p>
                      <div className="grid grid-cols-2 gap-3 bg-[#F0F2F5] p-4 rounded-xl">
                        {jobRoles.map((role) => (
                          <label
                            key={`grader-${role}`}
                            className="flex items-center gap-2 cursor-pointer py-1"
                          >
                            <input
                              type="checkbox"
                              checked={dailyConfig.graderRoles?.includes(role)}
                              onChange={async (e) => {
                                const newRoles = e.target.checked
                                  ? [...(dailyConfig.graderRoles || []), role]
                                  : (dailyConfig.graderRoles || []).filter(
                                      (r) => r !== role
                                    );
                                setDailyConfig({
                                  ...dailyConfig,
                                  graderRoles: newRoles,
                                });
                                await setDoc(
                                  doc(db, 'settings', 'dailyConfig'),
                                  { graderRoles: newRoles },
                                  { merge: true }
                                );
                              }}
                              className="w-4 h-4 text-[#D85E38] rounded border-gray-300 focus:ring-[#D85E38]"
                            />
                            <span className="text-sm font-bold text-gray-700">
                              {String(role)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        const newDoc = await addDoc(
                          collection(db, 'dailyItems'),
                          {
                            title: '新增評分項目',
                            targetRoles: [],
                            createdAt: Date.now(),
                          }
                        );
                        setEditingDailyItemId(newDoc.id);
                        setEditDailyItemData({
                          title: '新增評分項目',
                          targetRoles: [],
                        });
                      }}
                      className="w-full py-4 bg-[#FCEEEA] rounded-full text-sm text-[#D85E38] font-bold flex justify-center items-center hover:bg-[#F9E2DB] transition-colors shadow-sm"
                    >
                      <PlusCircle c="w-5 h-5 mr-2" /> 新增評分項目
                    </button>

                    {dailyItems.length === 0 ? (
                      <div className="text-center py-10 bg-white rounded-[24px] text-gray-400 font-bold text-sm soft-shadow">
                        目前尚未建立任何評分項目
                      </div>
                    ) : (
                      dailyItems.map((item) => (
                        <div
                          key={item.id}
                          className="bg-white p-5 rounded-[24px] soft-shadow border border-gray-100 relative"
                        >
                          {editingDailyItemId === item.id ? (
                            <div className="space-y-4">
                              <div>
                                <label className="text-xs font-bold text-gray-500 mb-1.5 block">
                                  項目名稱
                                </label>
                                <input
                                  type="text"
                                  value={editDailyItemData.title}
                                  onChange={(e) =>
                                    setEditDailyItemData({
                                      ...editDailyItemData,
                                      title: e.target.value,
                                    })
                                  }
                                  className="w-full p-3.5 bg-[#F0F2F5] rounded-xl font-bold text-sm text-[#1A1A1A] outline-none focus:ring-2 focus:ring-[#D85E38]/50"
                                  placeholder="例如：服裝儀容"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <label className="text-xs font-bold text-gray-500 block pl-1">
                                    適用職位 (打勾後才會出現在評分清單)
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const isAllSelected =
                                        (editDailyItemData.targetRoles || [])
                                          .length === jobRoles.length;
                                      setEditDailyItemData({
                                        ...editDailyItemData,
                                        targetRoles: isAllSelected
                                          ? []
                                          : [...jobRoles],
                                      });
                                    }}
                                    className="text-[10px] font-bold px-3 py-1 rounded-md bg-[#FCEEEA] text-[#D85E38] hover:bg-[#F9E2DB] transition-colors"
                                  >
                                    {(editDailyItemData.targetRoles || [])
                                      .length === jobRoles.length
                                      ? '取消全選'
                                      : '全選所有職位'}
                                  </button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 bg-[#F0F2F5] p-3 rounded-xl">
                                  {jobRoles.map((role) => (
                                    <label
                                      key={role}
                                      className="flex items-center gap-2 cursor-pointer py-1"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={(
                                          editDailyItemData.targetRoles || []
                                        ).includes(role)}
                                        onChange={(e) => {
                                          const newRoles = e.target.checked
                                            ? [
                                                ...(editDailyItemData.targetRoles ||
                                                  []),
                                                role,
                                              ]
                                            : (
                                                editDailyItemData.targetRoles ||
                                                []
                                              ).filter((r) => r !== role);
                                          setEditDailyItemData({
                                            ...editDailyItemData,
                                            targetRoles: newRoles,
                                          });
                                        }}
                                        className="w-4 h-4 text-[#D85E38] rounded border-gray-300 focus:ring-[#D85E38]"
                                      />
                                      <span className="text-sm font-bold text-gray-700">
                                        {String(role)}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                              <div className="flex pt-2 gap-3">
                                <button
                                  onClick={() => setEditingDailyItemId(null)}
                                  className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-full text-sm font-bold hover:bg-gray-200 transition-colors"
                                >
                                  取消
                                </button>
                                <button
                                  onClick={async () => {
                                    await updateDoc(
                                      doc(db, 'dailyItems', item.id),
                                      editDailyItemData
                                    );
                                    setEditingDailyItemId(null);
                                    showToast('評分項目已儲存');
                                  }}
                                  className="flex-1 bg-[#1A1A1A] text-white py-3 rounded-full text-sm font-bold shadow-lg hover:bg-black transition-colors"
                                >
                                  儲存
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="absolute top-4 right-4 flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditingDailyItemId(item.id);
                                    setEditDailyItemData({
                                      title: item.title,
                                      targetRoles: item.targetRoles || [],
                                    });
                                  }}
                                  className="p-2 text-gray-400 hover:text-[#1A1A1A] bg-gray-50 rounded-full transition-colors"
                                >
                                  <Edit c="w-4 h-4" />
                                </button>
                                {deletingDailyItemId === item.id ? (
                                  <button
                                    onClick={async () => {
                                      await deleteDoc(
                                        doc(db, 'dailyItems', item.id)
                                      );
                                      setDeletingDailyItemId(null);
                                      showToast('項目已刪除');
                                    }}
                                    className="bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold animate-in fade-in"
                                  >
                                    確定刪除?
                                  </button>
                                ) : (
                                  <button
                                    onClick={() =>
                                      setDeletingDailyItemId(item.id)
                                    }
                                    className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 rounded-full transition-colors"
                                  >
                                    <Trash2 c="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                              <h3 className="font-black text-[#1A1A1A] text-lg pr-16 mb-2">
                                {String(item.title)}
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {(item.targetRoles || []).length === 0 ? (
                                  <span className="text-[10px] text-red-400 bg-red-50 px-2 py-1 rounded-md font-bold">
                                    尚未設定適用職位
                                  </span>
                                ) : (
                                  (item.targetRoles || []).map((r) => (
                                    <span
                                      key={r}
                                      className="text-[10px] text-gray-600 bg-gray-100 px-2.5 py-1 rounded-md font-bold"
                                    >
                                      {String(r)}
                                    </span>
                                  ))
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {isGrader && recordTab === 'grade' && (
                  <div className="space-y-5">
                    <div className="bg-white p-5 rounded-[24px] soft-shadow border border-gray-100 flex items-center justify-between sticky top-0 z-20">
                      <label className="font-black text-gray-700 flex items-center">
                        <CalendarIcon c="w-5 h-5 mr-2 text-[#D85E38]" />{' '}
                        評分日期
                      </label>
                      <input
                        type="date"
                        value={selectedRecordDate}
                        onChange={(e) => {
                          setSelectedRecordDate(e.target.value);
                          setGradingEmployeeId(null);
                        }}
                        className="p-2 bg-[#F0F2F5] rounded-xl outline-none font-bold text-sm text-[#1A1A1A] border-none"
                      />
                    </div>

                    {(() => {
                      const gradeTargetEmps = canEdit
                        ? employees
                        : employees.filter(
                            (e) => e.store === currentUserData?.store
                          );

                      if (gradeTargetEmps.length === 0)
                        return (
                          <p className="text-center text-gray-400 text-sm font-bold py-4">
                            目前沒有符合的員工資料
                          </p>
                        );
                      return gradeTargetEmps.map((emp) => {
                        const isGrading = gradingEmployeeId === emp.id;
                        const applicableItems = dailyItems.filter((item) =>
                          (item.targetRoles || []).includes(emp.role)
                        );
                        const dateRecords =
                          emp.dailyRecords?.[selectedRecordDate] || {};
                        const sc = dateRecords.scores || dateRecords;
                        const hasApplicable = applicableItems.length > 0;
                        const isCompletedToday =
                          hasApplicable &&
                          applicableItems.every(
                            (item) => sc[item.id] !== undefined
                          );
                        const needsAttention =
                          hasApplicable && !isCompletedToday;

                        return (
                          <div
                            key={emp.id}
                            className={`bg-white rounded-[24px] p-5 soft-shadow transition-all ${
                              isGrading
                                ? 'ring-2 ring-[#D85E38]/50 border-transparent'
                                : needsAttention
                                ? 'border-2 border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                                : 'border border-gray-100'
                            }`}
                          >
                            <div
                              className="flex justify-between items-center cursor-pointer"
                              onClick={() => {
                                if (!isGrading) {
                                  setGradingEmployeeId(emp.id);
                                  setGradingScores(sc);
                                } else {
                                  setGradingEmployeeId(null);
                                }
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-[#F0F2F5] rounded-full flex items-center justify-center shrink-0 overflow-hidden">
                                  {emp.avatarUrl ? (
                                    <img
                                      src={emp.avatarUrl}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <User c="w-6 h-6 text-gray-400" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-black text-[15px] text-[#1A1A1A]">
                                    {String(emp.name)}{' '}
                                    <span className="text-[10px] text-gray-400 font-bold ml-1 bg-gray-100 px-2 py-0.5 rounded-full">
                                      {String(emp.store)}
                                    </span>
                                  </p>
                                  <p className="text-[11px] font-bold mt-1 tracking-widest flex items-center gap-1">
                                    <RoleBadge role={emp.role} />
                                    {needsAttention ? (
                                      <span className="text-red-600 bg-red-100 px-1.5 py-0.5 rounded ml-1 font-black animate-pulse">
                                        待處理
                                      </span>
                                    ) : hasApplicable ? (
                                      <span className="text-[#2F7E5B] bg-[#F1F8F5] px-1.5 py-0.5 rounded ml-1">
                                        已完成
                                      </span>
                                    ) : (
                                      <span className="text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded ml-1">
                                        無項目
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>
                              <div>
                                <ChevronRight
                                  c={`w-5 h-5 transition-transform ${
                                    isGrading
                                      ? 'rotate-90 text-[#D85E38]'
                                      : needsAttention
                                      ? 'text-red-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              </div>
                            </div>

                            {isGrading && (
                              <div className="mt-5 pt-5 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                                {applicableItems.length === 0 ? (
                                  <div className="text-center p-4 bg-gray-50 rounded-xl text-xs font-bold text-gray-400">
                                    此職位目前無適用的平時評分項目
                                  </div>
                                ) : (
                                  <div className="space-y-4">
                                    {applicableItems.map((item) => (
                                      <div
                                        key={item.id}
                                        className="flex items-center justify-between bg-[#F0F2F5] p-3 rounded-xl"
                                      >
                                        <span className="font-bold text-sm text-gray-700">
                                          {String(item.title)}
                                        </span>
                                        <div className="flex items-center gap-2">
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            placeholder="分數"
                                            value={
                                              gradingScores[item.id] !==
                                              undefined
                                                ? gradingScores[item.id]
                                                : ''
                                            }
                                            onChange={(e) =>
                                              setGradingScores({
                                                ...gradingScores,
                                                [item.id]:
                                                  e.target.value === ''
                                                    ? ''
                                                    : Number(e.target.value),
                                              })
                                            }
                                            className="w-16 p-2 text-center rounded-lg font-black text-[#D85E38] outline-none border border-gray-200 focus:border-[#D85E38]"
                                          />
                                          <span className="text-xs font-bold text-gray-400">
                                            分
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                    <div className="flex pt-2">
                                      <button
                                        onClick={async () => {
                                          const finalScores = {
                                            ...gradingScores,
                                          };
                                          Object.keys(finalScores).forEach(
                                            (k) => {
                                              if (finalScores[k] === '')
                                                delete finalScores[k];
                                            }
                                          );
                                          const updatedRecords = {
                                            ...(emp.dailyRecords || {}),
                                          };
                                          updatedRecords[selectedRecordDate] = {
                                            scores: finalScores,
                                            status: canEdit
                                              ? 'approved'
                                              : 'pending',
                                            gradedBy: currentUserName,
                                            timestamp: Date.now(),
                                          };
                                          await updateDoc(
                                            doc(db, 'employees', emp.id),
                                            { dailyRecords: updatedRecords }
                                          );
                                          showToast(
                                            `${String(
                                              emp.name
                                            )} 的平時分數已送出！`
                                          );
                                          setGradingEmployeeId(null);
                                        }}
                                        className="w-full bg-[#1A1A1A] text-white py-3.5 rounded-xl text-sm font-bold shadow-lg hover:bg-black transition-colors flex items-center justify-center"
                                      >
                                        儲存本日評分
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}

                {recordTab === 'mine' && (
                  <div className="space-y-4">
                    {(() => {
                      const myDailyRecords =
                        currentUserData?.dailyRecords || {};
                      const dates = Object.keys(myDailyRecords).sort(
                        (a, b) => new Date(b) - new Date(a)
                      );

                      if (dates.length === 0)
                        return (
                          <div className="bg-white rounded-[24px] p-10 soft-shadow border border-gray-100 text-center flex flex-col items-center">
                            <CalendarIcon c="w-8 h-8 text-gray-300 mb-4" />
                            <p className="text-gray-400 font-bold text-sm">
                              目前尚無平時紀錄分數
                            </p>
                          </div>
                        );

                      return dates.map((dateStr) => {
                        const dateData = myDailyRecords[dateStr];
                        const scores = dateData.scores || dateData;
                        const status = dateData.status || 'approved';
                        const scoreKeys = Object.keys(scores);
                        if (scoreKeys.length === 0) return null;
                        const totalScore = scoreKeys.reduce(
                          (acc, itemId) => acc + (Number(scores[itemId]) || 0),
                          0
                        );

                        return (
                          <div
                            key={dateStr}
                            className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100 mb-4 animate-in slide-in-from-bottom-4"
                          >
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                              <div className="flex items-center">
                                <div className="bg-[#FCEEEA] p-2 rounded-lg mr-3">
                                  <CalendarIcon c="w-5 h-5 text-[#D85E38]" />
                                </div>
                                <div>
                                  <h3 className="font-black text-lg text-[#1A1A1A]">
                                    {String(dateStr)}
                                  </h3>
                                  <span
                                    className={`text-[9px] px-2 py-0.5 rounded-md font-bold mt-1 inline-block ${
                                      status === 'pending'
                                        ? 'bg-orange-100 text-orange-600'
                                        : 'bg-[#F1F8F5] text-[#2F7E5B]'
                                    }`}
                                  >
                                    {status === 'pending'
                                      ? '主管審核中'
                                      : '已核准'}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] text-gray-400 font-bold block mb-0.5">
                                  本日總分
                                </span>
                                <span className="font-black text-2xl text-[#D85E38]">
                                  {totalScore}
                                </span>
                              </div>
                            </div>

                            <div className="text-[10px] text-gray-400 font-bold mb-3 flex items-center bg-gray-50 px-3 py-2 rounded-lg w-max">
                              <User c="w-3.5 h-3.5 mr-1" /> 評分人：
                              {String(dateData.gradedBy || '管理員')}
                            </div>

                            <div className="space-y-3">
                              {scoreKeys.map((itemId) => {
                                const itemInfo = dailyItems.find(
                                  (item) => item.id === itemId
                                );
                                const title = itemInfo
                                  ? itemInfo.title
                                  : '已刪除的評分項目';
                                const score = scores[itemId];
                                const scoreColor =
                                  score >= 90
                                    ? 'text-[#2F7E5B]'
                                    : score >= 60
                                    ? 'text-[#D85E38]'
                                    : 'text-red-500';

                                return (
                                  <div
                                    key={itemId}
                                    className="flex justify-between items-center p-3 bg-[#F0F2F5] rounded-xl"
                                  >
                                    <span className="font-bold text-sm text-gray-700">
                                      {String(title)}
                                    </span>
                                    <span
                                      className={`font-black text-lg ${scoreColor}`}
                                    >
                                      {score}{' '}
                                      <span className="text-[10px] text-gray-400 ml-0.5">
                                        分
                                      </span>
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* --- 新增：事件檢討紀錄 (Incidents) --- */}
            {activeTab === 'incidents' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="mb-4 px-1 mt-2">
                  <h2 className="font-black text-[#1A1A1A] text-3xl tracking-tight">
                    {canEdit ? '管理檢討紀錄' : '事件檢討單'}
                    <span className="text-[#D85E38]">.</span>
                  </h2>
                </div>

                {canEdit && (
                  <div className="flex overflow-x-auto hide-scrollbar mt-4 pt-2 mb-4">
                    <button
                      onClick={() => setActiveIncidentStoreFilter('all')}
                      className={`px-5 py-3.5 font-bold text-[14px] whitespace-nowrap transition-all rounded-t-[16px] border border-b-0 flex items-center gap-2 relative top-[1px] ${
                        activeIncidentStoreFilter === 'all'
                          ? 'bg-white text-[#5C6AC4] border-gray-200 z-10 pb-4'
                          : 'bg-[#F0F2F5] text-gray-400 border-transparent hover:bg-gray-100'
                      }`}
                    >
                      全部門店
                    </button>
                    {stores.map((store) => (
                      <button
                        key={`inc-store-${store.id}`}
                        onClick={() => setActiveIncidentStoreFilter(store.name)}
                        className={`px-5 py-3.5 font-bold text-[14px] whitespace-nowrap transition-all rounded-t-[16px] border border-b-0 flex items-center gap-2 relative top-[1px] ${
                          activeIncidentStoreFilter === store.name
                            ? 'bg-white text-[#5C6AC4] border-gray-200 z-10 pb-4'
                            : 'bg-[#F0F2F5] text-gray-400 border-transparent hover:bg-gray-100'
                        }`}
                      >
                        {String(store.name)}
                      </button>
                    ))}
                    <div className="flex-1 border-b border-gray-200"></div>
                  </div>
                )}

                {canEdit && (
                  <div className="bg-white p-5 rounded-[28px] soft-shadow border border-gray-100 mb-6">
                    {isAddingIncident ? (
                      <div className="space-y-4 animate-in fade-in">
                        <h3 className="font-bold text-[#1A1A1A] mb-2 flex items-center">
                          <AlertTriangle c="w-4 h-4 mr-2 text-[#D85E38]" />{' '}
                          建立新檢討單
                        </h3>
                        <div>
                          <label className="text-xs font-bold text-gray-500 mb-1 block pl-1">
                            發生人員
                          </label>
                          <select
                            value={editIncidentData.empId}
                            onChange={(e) =>
                              setEditIncidentData({
                                ...editIncidentData,
                                empId: e.target.value,
                              })
                            }
                            className="w-full p-3.5 bg-[#F0F2F5] rounded-xl font-bold text-sm outline-none border-none"
                          >
                            <option value="">選擇員工...</option>
                            {employees
                              .filter(
                                (emp) =>
                                  activeIncidentStoreFilter === 'all' ||
                                  emp.store === activeIncidentStoreFilter
                              )
                              .map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                  {String(emp.name)} ({String(emp.store)})
                                </option>
                              ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-500 mb-1 block pl-1">
                            事件標題
                          </label>
                          <input
                            type="text"
                            value={editIncidentData.title}
                            onChange={(e) =>
                              setEditIncidentData({
                                ...editIncidentData,
                                title: e.target.value,
                              })
                            }
                            className="w-full p-3.5 bg-[#F0F2F5] rounded-xl font-bold text-sm outline-none border-none"
                            placeholder="例如：遲到、服裝不整、客訴..."
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-500 mb-1 block pl-1">
                            事件描述 (選填)
                          </label>
                          <textarea
                            value={editIncidentData.description}
                            onChange={(e) =>
                              setEditIncidentData({
                                ...editIncidentData,
                                description: e.target.value,
                              })
                            }
                            className="w-full p-3.5 bg-[#F0F2F5] rounded-xl text-sm outline-none min-h-[80px] border-none"
                            placeholder="輸入管理員補充的詳細狀況..."
                          />
                        </div>
                        <div className="flex gap-3 pt-2">
                          <button
                            onClick={() => {
                              setIsAddingIncident(false);
                              setEditIncidentData({
                                empId: '',
                                title: '',
                                description: '',
                              });
                            }}
                            className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-full font-bold text-sm"
                          >
                            取消
                          </button>
                          <button
                            onClick={async () => {
                              if (
                                !editIncidentData.empId ||
                                !editIncidentData.title.trim()
                              ) {
                                showToast('請選擇人員並輸入標題！');
                                return;
                              }
                              const empInfo = employees.find(
                                (e) => e.id === editIncidentData.empId
                              );
                              await addDoc(collection(db, 'incidents'), {
                                empId: empInfo.id,
                                empName: empInfo.name,
                                store: empInfo.store,
                                title: editIncidentData.title,
                                description: editIncidentData.description,
                                status: 'pending',
                                createdAt: Date.now(),
                              });
                              setIsAddingIncident(false);
                              setEditIncidentData({
                                empId: '',
                                title: '',
                                description: '',
                              });
                              showToast('已發送檢討單！');
                            }}
                            className="flex-1 py-3 bg-[#1A1A1A] text-white rounded-full font-bold text-sm shadow-lg"
                          >
                            發送
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsAddingIncident(true)}
                        className="w-full py-4 bg-[#FCEEEA] rounded-full text-sm text-[#D85E38] font-bold flex justify-center items-center hover:bg-[#F9E2DB] transition-colors border-none shadow-sm"
                      >
                        <PlusCircle c="w-5 h-5 mr-2" /> 新增事件檢討單
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-4">
                  {(() => {
                    let displayIncidents = canEdit
                      ? incidents
                      : incidents.filter(
                          (inc) => inc.empId === currentUserData?.id
                        );
                    if (canEdit && activeIncidentStoreFilter !== 'all')
                      displayIncidents = displayIncidents.filter(
                        (inc) => inc.store === activeIncidentStoreFilter
                      );
                    if (displayIncidents.length === 0)
                      return (
                        <div className="text-center py-10 bg-white rounded-[24px] text-gray-400 font-bold text-sm soft-shadow border border-gray-100">
                          目前尚無任何檢討紀錄
                        </div>
                      );

                    return displayIncidents.map((inc) => {
                      if (canEdit && editingIncidentId === inc.id) {
                        return (
                          <div
                            key={inc.id}
                            className="bg-white p-5 rounded-[24px] soft-shadow border border-gray-100 space-y-4 animate-in fade-in"
                          >
                            <input
                              type="text"
                              value={editIncidentData.title}
                              onChange={(e) =>
                                setEditIncidentData({
                                  ...editIncidentData,
                                  title: e.target.value,
                                })
                              }
                              className="w-full p-3.5 bg-[#F0F2F5] rounded-xl font-bold text-sm outline-none border-none"
                              placeholder="事件標題..."
                            />
                            <textarea
                              value={editIncidentData.description}
                              onChange={(e) =>
                                setEditIncidentData({
                                  ...editIncidentData,
                                  description: e.target.value,
                                })
                              }
                              className="w-full p-3.5 bg-[#F0F2F5] rounded-xl text-sm outline-none min-h-[80px] border-none"
                              placeholder="事件描述..."
                            />
                            <div className="flex gap-3">
                              <button
                                onClick={() => setEditingIncidentId(null)}
                                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-full font-bold text-sm"
                              >
                                取消
                              </button>
                              <button
                                onClick={async () => {
                                  await updateDoc(
                                    doc(db, 'incidents', inc.id),
                                    {
                                      title: editIncidentData.title,
                                      description: editIncidentData.description,
                                    }
                                  );
                                  setEditingIncidentId(null);
                                  showToast('已儲存變更');
                                }}
                                className="flex-1 py-3 bg-[#1A1A1A] text-white rounded-full font-bold text-sm shadow-lg"
                              >
                                儲存
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={inc.id}
                          className={`p-6 rounded-[24px] soft-shadow border relative overflow-hidden transition-all ${
                            inc.status === 'completed'
                              ? 'bg-white border-gray-100'
                              : 'bg-red-50/40 border-red-100'
                          }`}
                        >
                          {canEdit && (
                            <div className="absolute top-4 right-4 flex gap-1 z-10">
                              <button
                                onClick={() => {
                                  setEditingIncidentId(inc.id);
                                  setEditIncidentData({
                                    title: inc.title,
                                    description: inc.description || '',
                                  });
                                }}
                                className="p-2 text-gray-400 hover:text-[#1A1A1A] bg-gray-50 rounded-full"
                              >
                                <Edit c="w-4 h-4" />
                              </button>
                              {deletingIncidentId === inc.id ? (
                                <button
                                  onClick={async () => {
                                    await deleteDoc(
                                      doc(db, 'incidents', inc.id)
                                    );
                                    setDeletingIncidentId(null);
                                    showToast('已刪除！');
                                  }}
                                  className="bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold animate-in fade-in"
                                >
                                  確定刪除?
                                </button>
                              ) : (
                                <button
                                  onClick={() => setDeletingIncidentId(inc.id)}
                                  className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 rounded-full"
                                >
                                  <Trash2 c="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          )}
                          <div className="flex items-center gap-2 mb-3">
                            {inc.status === 'completed' ? (
                              <CheckCircle2 c="w-5 h-5 text-[#2F7E5B]" />
                            ) : (
                              <AlertTriangle c="w-5 h-5 text-red-500" />
                            )}
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                inc.status === 'completed'
                                  ? 'bg-[#F1F8F5] text-[#2F7E5B]'
                                  : 'bg-red-100 text-red-600'
                              }`}
                            >
                              {inc.status === 'completed'
                                ? '已結案'
                                : '待員工簽核'}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold">
                              {new Date(inc.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="font-black text-lg text-[#1A1A1A] mb-1 pr-16">
                            {String(inc.title)}
                          </h3>
                          {canEdit && (
                            <p className="text-[10px] text-gray-500 font-bold mb-2">
                              發生人員：{String(inc.empName)} (
                              {String(inc.store)})
                            </p>
                          )}
                          {inc.description && (
                            <p className="text-sm text-gray-600 mb-4 bg-white p-3 rounded-xl border border-gray-100">
                              {String(inc.description)}
                            </p>
                          )}

                          {inc.status === 'completed' ? (
                            <div className="mt-4 border-t border-gray-100 pt-4">
                              <p className="text-xs font-bold text-gray-400 mb-2">
                                員工檢討內容
                              </p>
                              <p className="text-sm text-[#1A1A1A] font-bold bg-[#F0F2F5] p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
                                {String(inc.reviewText)}
                              </p>
                              <div className="mt-4 flex justify-between items-end border-t border-dashed border-gray-200 pt-3">
                                <div className="text-[10px] text-gray-400 font-bold">
                                  簽署時間
                                  <br />
                                  <span className="text-gray-600">
                                    {new Date(inc.completedAt).toLocaleString()}
                                  </span>
                                </div>
                                <div className="flex flex-col items-center">
                                  <span className="text-[10px] text-gray-400 font-bold mb-1">
                                    本人親簽
                                  </span>
                                  <img
                                    src={inc.signatureBase64}
                                    alt="簽名"
                                    className="h-12 object-contain bg-white px-2 rounded border border-gray-100"
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (
                            !canEdit && (
                              <button
                                onClick={() =>
                                  setReviewModal({
                                    show: true,
                                    incident: inc,
                                    text: '',
                                  })
                                }
                                className="mt-4 w-full py-3.5 bg-red-500 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-red-600 transition-colors flex justify-center items-center"
                              >
                                <PenTool c="w-4 h-4 mr-2" /> 填寫檢討與簽名
                              </button>
                            )
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {/* --- 個人資料 / 人員名單 --- */}
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="mb-4 px-1 mt-2">
                  <h2 className="font-black text-[#1A1A1A] text-3xl tracking-tight">
                    {isProfileTabAdmin ? '人員門店' : '個人資料'}
                    <span className="text-[#D85E38]">.</span>
                  </h2>
                </div>

                {isProfileTabAdmin && (
                  <div className="mb-4">
                    <div className="bg-white p-2 rounded-full soft-shadow flex items-center border border-gray-50 mb-6">
                      <div className="bg-[#F0F2F5] p-3 rounded-full">
                        <Search c="w-4 h-4 text-gray-500" />
                      </div>
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="搜尋姓名或門店..."
                        className="flex-1 bg-transparent outline-none text-sm font-bold text-gray-700 px-3 border-none"
                      />
                    </div>

                    <div className="flex overflow-x-auto hide-scrollbar mt-4 pt-2 mb-4">
                      <button
                        onClick={() => setActiveStoreFilter('all')}
                        className={`px-5 py-3.5 font-bold text-[14px] whitespace-nowrap transition-all rounded-t-[16px] border border-b-0 flex items-center gap-2 relative top-[1px] ${
                          activeStoreFilter === 'all'
                            ? 'bg-white text-[#5C6AC4] border-gray-200 z-10 pb-4'
                            : 'bg-[#F0F2F5] text-gray-400 border-transparent hover:bg-gray-100'
                        }`}
                      >
                        全部門店
                      </button>
                      {stores.map((store) => (
                        <button
                          key={store.id}
                          draggable={canEdit}
                          onDragStart={() => {
                            if (canEdit) setDraggedStoreId(store.id);
                          }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (canEdit) handleStoreDrop(store.id);
                          }}
                          onClick={() => setActiveStoreFilter(store.name)}
                          className={`px-5 py-3.5 font-bold text-[14px] whitespace-nowrap transition-all rounded-t-[16px] border border-b-0 flex items-center gap-2 relative top-[1px] ${
                            activeStoreFilter === store.name
                              ? 'bg-white text-[#5C6AC4] border-gray-200 z-10 pb-4'
                              : 'bg-[#F0F2F5] text-gray-400 border-transparent hover:bg-gray-100'
                          } ${
                            draggedStoreId === store.id
                              ? 'opacity-40 border-dashed border-[#5C6AC4]'
                              : ''
                          }`}
                        >
                          {String(store.name)}
                        </button>
                      ))}
                      {canEdit && (
                        <button
                          onClick={() => setIsAddingStore(true)}
                          className="px-4 py-3.5 text-gray-400 hover:text-[#5C6AC4] border-b border-gray-200 flex-1 text-left flex items-center min-w-[100px]"
                        >
                          <PlusCircle c="w-4 h-4 mr-1" />{' '}
                          <span className="text-[12px] font-bold">
                            新增門店
                          </span>
                        </button>
                      )}
                      {!canEdit && (
                        <div className="flex-1 border-b border-gray-200"></div>
                      )}
                    </div>

                    {canEdit && isAddingStore && (
                      <div className="mb-4 bg-white p-4 rounded-[16px] soft-shadow flex gap-2 border border-gray-100 animate-in fade-in">
                        <input
                          type="text"
                          autoFocus
                          value={newStoreName}
                          onChange={(e) => setNewStoreName(e.target.value)}
                          className="flex-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none font-bold text-sm"
                          placeholder="輸入新門店名稱..."
                        />
                        <button
                          onClick={async () => {
                            if (newStoreName.trim()) {
                              await addDoc(collection(db, 'stores'), {
                                name: newStoreName.trim(),
                                order: stores.length,
                                createdAt: Date.now(),
                              });
                              setIsAddingStore(false);
                              setNewStoreName('');
                              setActiveStoreFilter(newStoreName.trim());
                              showToast('新門店已建立');
                            }
                          }}
                          className="bg-[#1A1A1A] text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm"
                        >
                          儲存
                        </button>
                        <button
                          onClick={() => {
                            setIsAddingStore(false);
                            setNewStoreName('');
                          }}
                          className="bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-xs font-bold"
                        >
                          取消
                        </button>
                      </div>
                    )}

                    {canEdit &&
                      activeStoreFilter !== 'all' &&
                      !isAddingStore &&
                      (() => {
                        const activeStoreObj = stores.find(
                          (s) => s.name === activeStoreFilter
                        );
                        if (!activeStoreObj) return null;
                        return (
                          <div className="mb-5 bg-white p-4 rounded-[20px] soft-shadow flex items-center justify-between border border-gray-100">
                            {editingStoreId === activeStoreObj.id ? (
                              <div className="flex-1 flex gap-2">
                                <input
                                  type="text"
                                  value={editStoreName}
                                  onChange={(e) =>
                                    setEditStoreName(e.target.value)
                                  }
                                  className="flex-1 p-2 bg-gray-50 border border-gray-200 rounded-lg outline-none font-bold text-sm"
                                  placeholder="門店名稱"
                                />
                                <button
                                  onClick={async () => {
                                    if (editStoreName.trim()) {
                                      const qSnap = employees.filter(
                                        (e) => e.store === activeStoreObj.name
                                      );
                                      for (let e of qSnap) {
                                        await updateDoc(
                                          doc(db, 'employees', e.id),
                                          { store: editStoreName.trim() }
                                        );
                                      }
                                      await updateDoc(
                                        doc(db, 'stores', activeStoreObj.id),
                                        { name: editStoreName.trim() }
                                      );
                                      setEditingStoreId(null);
                                      setActiveStoreFilter(
                                        editStoreName.trim()
                                      );
                                      showToast('門店名稱已更新');
                                    }
                                  }}
                                  className="bg-[#1A1A1A] text-white px-4 py-2 rounded-lg text-xs font-bold"
                                >
                                  儲存
                                </button>
                                <button
                                  onClick={() => setEditingStoreId(null)}
                                  className="bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-xs font-bold"
                                >
                                  取消
                                </button>
                              </div>
                            ) : (
                              <>
                                <h3 className="font-black text-[#1A1A1A] text-[15px] flex items-center">
                                  {String(activeStoreObj.name)}
                                  <span className="ml-3 text-[10px] bg-[#F0F2F5] text-gray-500 px-2.5 py-1 rounded-full">
                                    {
                                      employees.filter(
                                        (e) => e.store === activeStoreObj.name
                                      ).length
                                    }{' '}
                                    人
                                  </span>
                                </h3>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingStoreId(activeStoreObj.id);
                                      setEditStoreName(activeStoreObj.name);
                                    }}
                                    className="p-2 text-gray-400 hover:text-[#5C6AC4] bg-gray-50 rounded-full transition-colors"
                                  >
                                    <Edit c="w-4 h-4" />
                                  </button>
                                  {deletingStoreId === activeStoreObj.id ? (
                                    <button
                                      onClick={async () => {
                                        await deleteDoc(
                                          doc(db, 'stores', activeStoreObj.id)
                                        );
                                        setDeletingStoreId(null);
                                        setActiveStoreFilter('all');
                                        showToast('門店已刪除');
                                      }}
                                      className="bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold animate-in fade-in"
                                    >
                                      確定刪除?
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() =>
                                        setDeletingStoreId(activeStoreObj.id)
                                      }
                                      className="p-2 text-gray-400 hover:text-red-500 bg-gray-50 rounded-full transition-colors"
                                    >
                                      <Trash2 c="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })()}
                  </div>
                )}

                {isProfileTabAdmin && (
                  <div className="bg-white p-4 rounded-[28px] soft-shadow mb-4 border border-gray-50">
                    {isAddingEmployee ? (
                      <div className="flex flex-col space-y-4 bg-[#F0F2F5] p-6 rounded-[24px]">
                        <h3 className="font-black text-lg text-[#1A1A1A] mb-2 flex items-center">
                          <User c="w-5 h-5 mr-2 text-[#D85E38]" /> 新增人員
                        </h3>
                        <div>
                          <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                            員工姓名
                          </label>
                          <input
                            type="text"
                            value={newEmployeeData.name}
                            onChange={(e) =>
                              setNewEmployeeData({
                                ...newEmployeeData,
                                name: e.target.value,
                              })
                            }
                            className="w-full p-3.5 bg-white border-none rounded-[16px] font-bold text-sm outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A]"
                            placeholder="輸入姓名"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                              所屬門店
                            </label>
                            <select
                              value={newEmployeeData.store}
                              onChange={(e) =>
                                setNewEmployeeData({
                                  ...newEmployeeData,
                                  store: e.target.value,
                                })
                              }
                              className="w-full p-3.5 bg-white border-none rounded-[16px] text-sm font-bold outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A]"
                            >
                              <option value="" disabled>
                                選擇門店...
                              </option>
                              {stores.map((store) => (
                                <option key={store.id} value={store.name}>
                                  {String(store.name)}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                              職位權限
                            </label>
                            <select
                              value={newEmployeeData.role}
                              onChange={(e) =>
                                setNewEmployeeData({
                                  ...newEmployeeData,
                                  role: e.target.value,
                                })
                              }
                              className="w-full p-3.5 bg-white border-none rounded-[16px] text-sm font-bold outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A]"
                            >
                              <option value="" disabled>
                                選擇職位...
                              </option>
                              {jobRoles.map((role) => (
                                <option key={role} value={role}>
                                  {String(role)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                            登入密碼 (6碼數字)
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            value={newEmployeeData.password}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '');
                              if (val.length <= 6)
                                setNewEmployeeData({
                                  ...newEmployeeData,
                                  password: val,
                                });
                            }}
                            className="w-full p-3.5 bg-white border-none rounded-[16px] font-bold text-sm outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A] tracking-widest"
                            placeholder="設定6碼密碼"
                          />
                        </div>
                        <div className="flex gap-3 pt-2">
                          <button
                            onClick={() => {
                              setIsAddingEmployee(false);
                              setNewEmployeeData({
                                name: '',
                                store: '',
                                role: '',
                                password: '',
                              });
                            }}
                            className="flex-1 py-3.5 bg-white text-gray-600 text-sm font-bold rounded-full shadow-sm hover:bg-gray-100 transition-colors"
                          >
                            取消
                          </button>
                          <button
                            onClick={saveNewEmployee}
                            className="flex-1 py-3.5 bg-[#1A1A1A] text-white text-sm font-bold rounded-full shadow-lg hover:bg-black transition-colors"
                          >
                            儲存新增
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsAddingEmployee(true)}
                        className="w-full py-4 bg-[#FCEEEA] rounded-full text-sm text-[#D85E38] font-bold flex justify-center items-center hover:bg-[#F9E2DB] transition-colors border-none shadow-sm"
                      >
                        <PlusCircle c="w-5 h-5 mr-2" /> 直接新增人員
                      </button>
                    )}
                  </div>
                )}

                {filteredDisplayEmployees.map((emp) => {
                  const empIncidents = incidents.filter(
                    (inc) => inc.empId === emp.id
                  );
                  const activeEmpTab = empTabs[emp.id] || 'incidents';

                  let totalOverallScore = 0;
                  let monthTotalScore = 0;
                  let monthDays = 0;
                  const currentMonthStr = new Date().toISOString().slice(0, 7);
                  Object.entries(emp.dailyRecords || {}).forEach(
                    ([dateStr, recordData]: any) => {
                      if (recordData.status === 'approved') {
                        const sc = recordData.scores || recordData;
                        const vals = Object.values(sc).map(Number);
                        if (vals.length > 0) {
                          const dailyAvg =
                            vals.reduce((a, b) => a + b, 0) / vals.length;
                          totalOverallScore += vals.reduce((a, b) => a + b, 0);
                          if (dateStr.startsWith(currentMonthStr)) {
                            monthTotalScore += dailyAvg;
                            monthDays++;
                          }
                        }
                      }
                    }
                  );
                  const monthAvg =
                    monthDays > 0 ? Math.round(monthTotalScore / monthDays) : 0;

                  return (
                    <div
                      key={emp.id}
                      className="bg-white rounded-[32px] p-6 soft-shadow relative mb-4 border border-gray-50 flex flex-col overflow-hidden"
                    >
                      {editingEmployeeId === emp.id ? (
                        <div className="flex flex-col space-y-4 bg-[#F0F2F5] p-6 rounded-[24px] mb-4">
                          <h3 className="font-black text-lg text-[#1A1A1A] mb-2 flex items-center">
                            <Edit c="w-5 h-5 mr-2 text-[#D85E38]" />{' '}
                            編輯人員資料
                          </h3>
                          <div className="flex items-center gap-4 mb-2">
                            <label className="relative w-16 h-16 rounded-full bg-white flex items-center justify-center overflow-hidden cursor-pointer group border-2 border-dashed border-gray-300">
                              {editEmployeeData.avatarUrl || emp.avatarUrl ? (
                                <img
                                  src={
                                    editEmployeeData.avatarUrl || emp.avatarUrl
                                  }
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <User c="w-8 h-8 text-gray-400" />
                              )}
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera c="w-5 h-5 text-white" />
                              </div>
                              <input
                                type="file"
                                className="hidden"
                                accept="image/*"
                                onChange={(e) =>
                                  handleAvatarUpload(emp.id, e, true)
                                }
                              />
                            </label>
                            <span className="text-xs text-gray-500 font-bold">
                              點擊更換大頭照
                            </span>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                              員工姓名
                            </label>
                            <input
                              type="text"
                              value={editEmployeeData.name}
                              onChange={(e) =>
                                setEditEmployeeData({
                                  ...editEmployeeData,
                                  name: e.target.value,
                                })
                              }
                              className="w-full p-3.5 bg-white border-none rounded-[16px] font-bold text-sm outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A]"
                              placeholder="修改姓名"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                                所屬門店
                              </label>
                              <select
                                value={editEmployeeData.store}
                                onChange={(e) =>
                                  setEditEmployeeData({
                                    ...editEmployeeData,
                                    store: e.target.value,
                                  })
                                }
                                className="w-full p-3.5 bg-white border-none rounded-[16px] text-sm font-bold outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A]"
                              >
                                {stores.map((store) => (
                                  <option key={store.id} value={store.name}>
                                    {String(store.name)}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                                職位權限
                              </label>
                              <select
                                value={editEmployeeData.role}
                                onChange={(e) =>
                                  setEditEmployeeData({
                                    ...editEmployeeData,
                                    role: e.target.value,
                                  })
                                }
                                className="w-full p-3.5 bg-white border-none rounded-[16px] text-sm font-bold outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A]"
                              >
                                {jobRoles.map((role) => (
                                  <option key={role} value={role}>
                                    {String(role)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 mb-1.5 block pl-1">
                              登入密碼 (6碼數字)
                            </label>
                            <input
                              type="text"
                              maxLength={6}
                              value={editEmployeeData.password}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '');
                                if (val.length <= 6)
                                  setEditEmployeeData({
                                    ...editEmployeeData,
                                    password: val,
                                  });
                              }}
                              className="w-full p-3.5 bg-white border-none rounded-[16px] font-bold text-sm outline-none focus:ring-2 focus:ring-[#D85E38]/50 text-[#1A1A1A] tracking-widest"
                              placeholder="輸入新密碼"
                            />
                          </div>
                          <div className="flex gap-3 pt-2">
                            <button
                              onClick={() => setEditingEmployeeId(null)}
                              className="flex-1 py-3.5 bg-white text-gray-600 text-sm font-bold rounded-full shadow-sm hover:bg-gray-100 transition-colors"
                            >
                              取消
                            </button>
                            <button
                              onClick={() => saveEditEmployee(emp.id)}
                              className="flex-1 py-3.5 bg-[#1A1A1A] text-white text-sm font-bold rounded-full shadow-lg hover:bg-black transition-colors"
                            >
                              儲存變更
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* === 第一面：基本資料 === */}
                          <div className="flex justify-between items-start mb-5">
                            <div className="flex items-center space-x-4">
                              <label className="relative w-16 h-16 rounded-full bg-[#F0F2F5] flex items-center justify-center overflow-hidden cursor-pointer group border-2 border-white shadow-sm">
                                {emp.avatarUrl ? (
                                  <img
                                    src={emp.avatarUrl}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <User c="w-8 h-8 text-gray-400" />
                                )}
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Camera c="w-5 h-5 text-white" />
                                </div>
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleAvatarUpload(emp.id, e, false)
                                  }
                                />
                              </label>
                              <div>
                                <h3 className="font-black text-xl mb-1">
                                  {String(emp.name)}
                                </h3>
                                <div className="flex items-center gap-2">
                                  <RoleBadge role={emp.role} />
                                  <span className="text-xs text-gray-500 font-bold bg-gray-100 px-2 py-0.5 rounded-full">
                                    {String(emp.store)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {isProfileTabAdmin && (
                              <div className="flex items-center gap-1 bg-[#F0F2F5] p-1 rounded-full relative z-10">
                                <button
                                  onClick={() => startEditEmployee(emp)}
                                  className="text-gray-500 hover:text-[#1A1A1A] p-2 hover:bg-white rounded-full transition-colors"
                                >
                                  <Edit c="w-4 h-4" />
                                </button>
                                {deletingEmployeeId === emp.id ? (
                                  <button
                                    onClick={async () => {
                                      await deleteDoc(
                                        doc(db, 'employees', emp.id)
                                      );
                                      setDeletingEmployeeId(null);
                                      showToast('人員已刪除');
                                    }}
                                    className="bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold animate-in fade-in"
                                  >
                                    確定刪除?
                                  </button>
                                ) : (
                                  <button
                                    onClick={() =>
                                      setDeletingEmployeeId(emp.id)
                                    }
                                    className="text-gray-400 hover:text-red-500 p-2 hover:bg-white rounded-full transition-colors"
                                  >
                                    <Trash2 c="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          {/* === 後台：風琴式切換 UI === */}
                          {isProfileTabAdmin ? (
                            <>
                              <div className="flex bg-[#F0F2F5] p-1 rounded-xl mb-4 overflow-x-auto hide-scrollbar">
                                <button
                                  onClick={() =>
                                    setEmpTabs((p) => ({
                                      ...p,
                                      [emp.id]: 'incidents',
                                    }))
                                  }
                                  className={`px-4 py-2 text-[11px] font-bold rounded-lg whitespace-nowrap flex-1 transition-all ${
                                    activeEmpTab === 'incidents'
                                      ? 'bg-white shadow-sm text-[#D85E38]'
                                      : 'text-gray-500 hover:text-gray-700'
                                  }`}
                                >
                                  檢討紀錄
                                </button>
                                <button
                                  onClick={() =>
                                    setEmpTabs((p) => ({
                                      ...p,
                                      [emp.id]: 'daily',
                                    }))
                                  }
                                  className={`px-4 py-2 text-[11px] font-bold rounded-lg whitespace-nowrap flex-1 transition-all ${
                                    activeEmpTab === 'daily'
                                      ? 'bg-white shadow-sm text-[#D85E38]'
                                      : 'text-gray-500 hover:text-gray-700'
                                  }`}
                                >
                                  平時紀錄
                                </button>
                                <button
                                  onClick={() =>
                                    setEmpTabs((p) => ({
                                      ...p,
                                      [emp.id]: 'personality',
                                    }))
                                  }
                                  className={`px-4 py-2 text-[11px] font-bold rounded-lg whitespace-nowrap flex-1 transition-all ${
                                    activeEmpTab === 'personality'
                                      ? 'bg-white shadow-sm text-[#D85E38]'
                                      : 'text-gray-500 hover:text-gray-700'
                                  }`}
                                >
                                  個性特徵
                                </button>
                              </div>

                              <div className="flex-1">
                                {/* 第二面：管理檢討紀錄 */}
                                {activeEmpTab === 'incidents' && (
                                  <div className="animate-in fade-in duration-200">
                                    {empIncidents.length === 0 ? (
                                      <p className="text-center text-xs text-gray-400 font-bold bg-gray-50 p-6 rounded-xl border border-dashed border-gray-200">
                                        目前沒有檢討紀錄
                                      </p>
                                    ) : (
                                      <div className="space-y-3">
                                        {empIncidents.map((inc) => (
                                          <div
                                            key={inc.id}
                                            className="bg-red-50/50 rounded-xl p-4 border border-red-100"
                                          >
                                            <div className="flex justify-between items-start mb-2">
                                              <span className="text-sm font-black text-gray-800">
                                                {String(inc.title)}
                                              </span>
                                              {inc.status === 'completed' ? (
                                                <span className="text-[10px] text-[#2F7E5B] bg-[#F1F8F5] px-2 py-1 rounded-md font-bold">
                                                  已完成
                                                </span>
                                              ) : (
                                                <span className="text-[10px] text-red-500 bg-white px-2 py-1 rounded-md font-bold border border-red-100">
                                                  待簽寫
                                                </span>
                                              )}
                                            </div>
                                            {inc.status === 'completed' && (
                                              <div className="mt-3 bg-white p-3 rounded-lg shadow-sm border border-red-50">
                                                <p className="text-xs text-gray-700 font-bold leading-relaxed whitespace-pre-wrap">
                                                  {String(inc.reviewText)}
                                                </p>
                                                <div className="border-t border-dashed border-gray-200 mt-2 pt-2 flex justify-between items-end">
                                                  <div className="text-[9px] text-gray-400 font-bold">
                                                    簽署時間
                                                    <br />
                                                    <span className="text-gray-500">
                                                      {new Date(
                                                        inc.completedAt
                                                      ).toLocaleDateString()}
                                                    </span>
                                                  </div>
                                                  <img
                                                    src={inc.signatureBase64}
                                                    className="h-6 object-contain"
                                                    alt="簽名"
                                                  />
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* 第三面：平時紀錄統計 */}
                                {activeEmpTab === 'daily' && (
                                  <div className="animate-in fade-in duration-200 grid grid-cols-2 gap-3">
                                    <div className="bg-[#F0F2F5] p-4 rounded-xl flex flex-col items-center justify-center text-center">
                                      <p className="text-[10px] font-bold text-gray-500 mb-1">
                                        當月平均分數
                                      </p>
                                      <p className="text-2xl font-black text-[#D85E38]">
                                        {monthAvg}{' '}
                                        <span className="text-[10px] text-gray-400">
                                          分
                                        </span>
                                      </p>
                                    </div>
                                    <div className="bg-[#F0F2F5] p-4 rounded-xl flex flex-col items-center justify-center text-center">
                                      <p className="text-[10px] font-bold text-gray-500 mb-1">
                                        平時紀錄總分
                                      </p>
                                      <p className="text-2xl font-black text-[#1A1A1A]">
                                        {totalOverallScore}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {/* 第四面：個性特徵 (後台可自由編輯) */}
                                {activeEmpTab === 'personality' && (
                                  <div className="animate-in fade-in duration-200">
                                    <textarea
                                      value={
                                        editPersonalityObj[emp.id] !== undefined
                                          ? editPersonalityObj[emp.id]
                                          : emp.personalityText || ''
                                      }
                                      onChange={(e) =>
                                        setEditPersonalityObj((p) => ({
                                          ...p,
                                          [emp.id]: e.target.value,
                                        }))
                                      }
                                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 min-h-[100px] resize-none"
                                      placeholder="請輸入此人的性格特徵或備註..."
                                    />
                                    <div className="flex justify-end mt-2">
                                      <button
                                        onClick={async () => {
                                          const txt =
                                            editPersonalityObj[emp.id] !==
                                            undefined
                                              ? editPersonalityObj[emp.id]
                                              : emp.personalityText || '';
                                          await updateDoc(
                                            doc(db, 'employees', emp.id),
                                            { personalityText: txt }
                                          );
                                          showToast('已儲存個性特徵！');
                                        }}
                                        className="bg-[#1A1A1A] text-white text-xs px-5 py-2.5 rounded-full font-bold hover:bg-black transition-colors shadow-sm"
                                      >
                                        儲存設定
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </>
                          ) : (
                            /* === 前台員工視角：底部新增個性特徵填寫區 === */
                            <div className="mt-2 pt-5 border-t border-[#F0F2F5]">
                              <h4 className="font-black mb-3 flex items-center text-sm text-[#1A1A1A]">
                                <User c="w-4 h-4 mr-1.5 text-[#D85E38]" />{' '}
                                個人性格特徵
                              </h4>
                              {emp.personalityText ? (
                                <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-700 font-bold leading-relaxed border border-gray-100">
                                  {String(emp.personalityText)}
                                </div>
                              ) : (
                                <div className="flex flex-col gap-2 animate-in fade-in">
                                  <textarea
                                    id={`pers-${emp.id}`}
                                    className="bg-[#F0F2F5] p-4 rounded-xl text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-[#D85E38]/50 w-full min-h-[100px] resize-none"
                                    placeholder="請誠實填寫您的性格特徵 (注意：儲存後將無法自行更改)..."
                                  ></textarea>
                                  <button
                                    onClick={async () => {
                                      const txt = document.getElementById(
                                        `pers-${emp.id}`
                                      ).value;
                                      if (txt.trim()) {
                                        await updateDoc(
                                          doc(db, 'employees', emp.id),
                                          { personalityText: txt.trim() }
                                        );
                                        showToast('個性特徵已儲存');
                                      } else {
                                        showToast('請勿留白');
                                      }
                                    }}
                                    className="self-end bg-[#D85E38] text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-md hover:bg-[#C25330] transition-colors"
                                  >
                                    確認儲存
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>

          {/* --- 底部導覽列 --- */}
          <nav className="bg-white/95 backdrop-blur-md border-t border-gray-200/60 flex justify-around items-center h-[85px] pb-safe z-30 shrink-0 px-4 relative">
            <button
              onClick={handleRecordsTabClick}
              className={`flex flex-col items-center gap-1.5 flex-1 transition-colors ${
                activeTab === 'records' ? 'text-[#D85E38]' : 'text-gray-400'
              } relative`}
            >
              <div
                className={`p-2 rounded-full ${
                  activeTab === 'records' ? 'bg-[#FCEEEA]' : 'bg-transparent'
                }`}
              >
                <BarChart c="w-5 h-5" />
                {recordsBadgeCount > 0 && (
                  <span className="absolute top-1 right-8 w-3 h-3 bg-red-500 border border-white rounded-full flex items-center justify-center animate-pulse"></span>
                )}
              </div>
              <span className="text-[10px] font-bold">平時紀錄</span>
            </button>
            <button
              onClick={() => setActiveTab('incidents')}
              className={`flex flex-col items-center gap-1.5 flex-1 transition-colors ${
                activeTab === 'incidents' ? 'text-red-500' : 'text-gray-400'
              }`}
            >
              <div
                className={`p-2 rounded-full ${
                  activeTab === 'incidents' ? 'bg-red-50' : 'bg-transparent'
                }`}
              >
                <AlertTriangle c="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold">檢討</span>
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex flex-col items-center gap-1.5 flex-1 transition-colors ${
                activeTab === 'profile' || activeTab === 'pending'
                  ? 'text-[#D85E38]'
                  : 'text-gray-400'
              }`}
            >
              <div
                className={`p-2 rounded-full ${
                  activeTab === 'profile' || activeTab === 'pending'
                    ? 'bg-[#FCEEEA]'
                    : 'bg-transparent'
                }`}
              >
                <User c="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold">
                {isProfileTabAdmin ? '人員門店' : '個人資料'}
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* 員工填寫檢討紀錄彈窗 */}
      {reviewModal.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-[32px] w-full max-w-sm shadow-2xl animate-in zoom-in-95 max-h-[90vh] flex flex-col">
            <h3 className="font-black text-xl mb-4 text-[#1A1A1A] flex items-center">
              <PenTool c="w-6 h-6 mr-2 text-red-500" /> 填寫檢討與簽名
            </h3>
            <div className="bg-red-50 p-4 rounded-xl mb-4 border border-red-100 shrink-0">
              <p className="font-bold text-red-800 text-sm mb-1">
                {String(reviewModal.incident?.title)}
              </p>
              <p className="text-xs text-red-600">
                {String(reviewModal.incident?.description)}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-4 hide-scrollbar">
              <div>
                <label className="text-[11px] font-bold text-gray-500 block mb-1.5">
                  我的檢討內容
                </label>
                <textarea
                  value={reviewModal.text}
                  onChange={(e) =>
                    setReviewModal({ ...reviewModal, text: e.target.value })
                  }
                  className="w-full p-4 bg-[#F0F2F5] rounded-xl text-sm outline-none border-none min-h-[100px] font-bold text-gray-700"
                  placeholder="請輸入您對此次事件的檢討與改善方式..."
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 block mb-1.5">
                  員工簽名
                </label>
                <SignaturePad
                  onSave={async (base64) => {
                    if (!reviewModal.text.trim()) {
                      showToast('請填寫檢討內容！');
                      return;
                    }
                    try {
                      await updateDoc(
                        doc(db, 'incidents', reviewModal.incident.id),
                        {
                          status: 'completed',
                          reviewText: reviewModal.text,
                          signatureBase64: base64,
                          completedAt: Date.now(),
                        }
                      );
                      setReviewModal({ show: false, incident: null, text: '' });
                      showToast('檢討單已完成！');
                    } catch (error) {
                      showToast('儲存失敗，請檢查網路連線。');
                    }
                  }}
                />
              </div>
            </div>

            <button
              onClick={() =>
                setReviewModal({ show: false, incident: null, text: '' })
              }
              className="mt-4 w-full py-3 bg-gray-100 text-gray-600 rounded-full font-bold text-sm shrink-0 hover:bg-gray-200 transition-colors"
            >
              取消返回
            </button>
          </div>
        </div>
      )}

      {/* 考官簽核彈出視窗 (用於實作/口述) */}
      {proctorModal.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-[32px] w-full max-w-sm text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-[#FCEEEA] rounded-full mx-auto mb-4 flex items-center justify-center">
              <CheckSquare c="w-8 h-8 text-[#D85E38]" />
            </div>
            <h3 className="font-black text-xl mb-2 text-[#1A1A1A]">考官確認</h3>
            <p className="text-sm text-gray-500 font-bold mb-4">
              是否確認該名員工已完成此項目的現場考核？
              <br />
              <span className="text-[#D85E38] text-[11px] mt-2 inline-block bg-orange-50 px-3 py-1 rounded-full">
                目前考官：{String(proctorModal.proctorName)}
              </span>
            </p>

            {(() => {
              const exam = exams.find((e) => e.id === proctorModal.examId);
              if (exam && (exam.description || exam.correctAnswer)) {
                return (
                  <div className="text-left bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100 max-h-[30vh] overflow-y-auto">
                    <span className="text-[10px] text-[#D85E38] font-bold block mb-1">
                      參考解答 / 考官核對：
                    </span>
                    <p className="text-sm text-gray-700 font-bold whitespace-pre-wrap break-words">
                      {exam.description || exam.correctAnswer}
                    </p>
                  </div>
                );
              }
              return null;
            })()}

            <div className="flex gap-3">
              <button
                onClick={() =>
                  setProctorModal({
                    show: false,
                    examId: null,
                    proctorName: '',
                  })
                }
                className="flex-1 py-3.5 bg-gray-100 text-gray-600 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={submitProctorSignoff}
                className="flex-1 py-3.5 bg-[#D85E38] text-white rounded-full font-bold text-sm shadow-lg hover:bg-[#C25330] transition-colors"
              >
                確認核准
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 考官評閱問答題視窗 */}
      {proctorReviewModal.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-[32px] w-full max-w-sm text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-orange-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <PenTool c="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="font-black text-xl mb-2 text-[#1A1A1A]">考官評閱</h3>
            <p className="text-sm text-gray-500 font-bold mb-4">
              請確認該員工的作答是否通過？
              <br />
              <span className="text-orange-600 text-[11px] mt-2 inline-block bg-orange-50 px-3 py-1 rounded-full">
                評閱考官：{String(proctorReviewModal.proctorName)}
              </span>
            </p>

            {(() => {
              const reviewExam = exams.find(
                (e) => e.id === proctorReviewModal.examId
              );
              const reviewRecord =
                currentUserData?.examRecords?.[proctorReviewModal.examId];
              return (
                <div className="text-left bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100 max-h-[40vh] overflow-y-auto">
                  <div className="mb-3">
                    <span className="text-[10px] text-gray-400 font-bold block mb-1">
                      員工的作答：
                    </span>
                    <p className="text-sm text-gray-800 font-bold whitespace-pre-wrap break-words">
                      {reviewRecord?.userAnswer || '未填寫'}
                    </p>
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <span className="text-[10px] text-[#D85E38] font-bold block mb-1">
                      後台標準答案：
                    </span>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap break-words">
                      {reviewExam?.correctAnswer || '未設定標準答案'}
                    </p>
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-col gap-3">
              <button
                onClick={async () => {
                  const exam = exams.find(
                    (e) => e.id === proctorReviewModal.examId
                  );
                  if (!exam) return;
                  const newRecords = { ...currentUserData.examRecords };
                  const prevMistakes = newRecords[exam.id]?.mistakes || 0;
                  newRecords[exam.id] = {
                    ...newRecords[exam.id],
                    status: 'passed',
                    approver: proctorReviewModal.proctorName,
                    timestamp: Date.now(),
                    title: exam.title,
                    mistakes: prevMistakes,
                  };
                  await updateDoc(doc(db, 'employees', currentUserData.id), {
                    examRecords: newRecords,
                  });
                  showToast('已核准通過！');
                  setProctorReviewModal({
                    show: false,
                    examId: null,
                    proctorName: '',
                  });
                }}
                className="w-full py-3.5 bg-[#2F7E5B] text-white rounded-full font-bold text-sm shadow-lg hover:bg-[#256348] transition-colors"
              >
                通過 (Pass)
              </button>
              <button
                onClick={async () => {
                  const exam = exams.find(
                    (e) => e.id === proctorReviewModal.examId
                  );
                  if (!exam) return;
                  const newRecords = { ...currentUserData.examRecords };
                  const prevMistakes = newRecords[exam.id]?.mistakes || 0;
                  newRecords[exam.id] = {
                    ...newRecords[exam.id],
                    status: 'failed',
                    approver: proctorReviewModal.proctorName,
                    timestamp: Date.now(),
                    title: exam.title,
                    mistakes: prevMistakes + 1,
                  };
                  await updateDoc(doc(db, 'employees', currentUserData.id), {
                    examRecords: newRecords,
                  });
                  showToast('已退回，需重新作答。');
                  setProctorReviewModal({
                    show: false,
                    examId: null,
                    proctorName: '',
                  });
                }}
                className="w-full py-3.5 bg-red-500 text-white rounded-full font-bold text-sm shadow-lg hover:bg-red-600 transition-colors"
              >
                不通過 (Fail)
              </button>
              <button
                onClick={() =>
                  setProctorReviewModal({
                    show: false,
                    examId: null,
                    proctorName: '',
                  })
                }
                className="w-full py-3.5 bg-gray-100 text-gray-600 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors"
              >
                取消返回
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 bg-[#242424] text-white px-6 py-3.5 rounded-full z-[100] text-xs font-bold shadow-[0_10px_30px_rgba(0,0,0,0.2)] animate-in fade-in slide-in-from-bottom-4 flex items-center whitespace-nowrap">
          {String(toast)}
        </div>
      )}
    </div>
  );
}
