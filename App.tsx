
import React, { useState, useEffect } from 'react';
import { Grade, ClassName, Subject, Period, Question, UserAnswer, TestResult } from './types';
import { GRADES, CLASS_MAP, PERIODS, TOTAL_QUESTIONS } from './constants';
import { generateQuestions, analyzeResult, speakText } from './services/geminiService'; // Import speakText
import Quiz from './components/Quiz';
import Ranking from './components/Ranking';

type Screen = 'login' | 'setup' | 'quiz' | 'result' | 'ranking';

// Fisher-Yates shuffle algorithm to randomize question order
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('login');
  const [studentName, setStudentName] = useState('');
  const [grade, setGrade] = useState<Grade>(1);
  const [className, setClassName] = useState<ClassName>('1A1');
  const [subject, setSubject] = useState<Subject>('Toán');
  const [period, setPeriod] = useState<Period>('Giữa học kì I');
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  const [allResults, setAllResults] = useState<TestResult[]>([]);

  // Load results from storage
  useEffect(() => {
    const saved = localStorage.getItem('primary_results');
    if (saved) {
      try {
        setAllResults(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading results", e);
      }
    }
  }, []);

  const saveResult = (result: TestResult) => {
    const updated = [result, ...allResults];
    setAllResults(updated);
    localStorage.setItem('primary_results', JSON.stringify(updated));
  };

  const handleLoginSubmit = () => {
    if (!studentName.trim()) {
      alert("Vui lòng nhập Họ và Tên!");
      return;
    }
    setScreen('setup');
  };

  const handleStartQuiz = async () => {
    // This check is redundant here because it's already done in handleLoginSubmit
    // but kept for consistency if direct access to 'setup' was possible.
    if (!studentName.trim()) {
      alert("Vui lòng nhập Họ và Tên!");
      return;
    }
    
    setLoading(true);
    setLoadingMsg('Đang soạn đề thi ngẫu nhiên từ thư viện KNTT...');
    try {
      const qs = await generateQuestions(grade, subject, period);
      // Shuffle questions before presenting to ensure variety
      const shuffledQs = shuffleArray(qs);
      setQuestions(shuffledQs);
      setScreen('quiz');
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi tạo đề. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  const onQuizComplete = async (answers: UserAnswer[], score: number) => {
    const result: TestResult = {
      id: Date.now().toString(),
      studentName,
      grade,
      className,
      subject,
      period,
      score,
      date: new Date().toLocaleString('vi-VN'),
      answers
    };

    setLoading(true);
    setLoadingMsg('Hệ thống AI đang chấm điểm và phân tích kết quả của em...');
    setLastResult(result);
    setScreen('result');

    try {
      const analysis = await analyzeResult(result, questions);
      const resultWithAnalysis = { ...result, aiAnalysis: analysis };
      setLastResult(resultWithAnalysis);
      saveResult(resultWithAnalysis);
    } catch (e) {
      console.error(e);
      saveResult(result);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setScreen('setup');
  };

  return (
    <div className="min-h-screen bg-[#f0f9ff] text-gray-800 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm py-4 px-6 md:px-12 flex justify-between items-center border-b-2 border-blue-100 z-10">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setScreen('login')}>
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <i className="fas fa-graduation-cap text-xl"></i>
          </div>
          <h1 className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
            ĐÁNH GIÁ MÔN TOÁN - TIẾNG VIỆT KNTT
          </h1>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={() => setScreen('ranking')}
            className="hidden md:flex items-center text-blue-600 font-bold hover:text-blue-800 transition-colors"
          >
            <i className="fas fa-trophy mr-2"></i> Bảng xếp hạng
          </button>
          {screen !== 'login' && (
            <div className="flex items-center bg-blue-50 px-4 py-2 rounded-full border border-blue-100">
              <span className="text-blue-800 font-semibold">{studentName} - {className}</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
        {loading && (
          <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-6">
            <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6 shadow-xl"></div>
            <p className="text-xl font-bold text-blue-800 mb-2">{loadingMsg}</p>
            <p className="text-gray-500 max-w-md">Vui lòng đợi trong giây lát, trí tuệ nhân tạo Gemini đang làm việc để mang lại trải nghiệm tốt nhất.</p>
          </div>
        )}

        {screen === 'login' && (
          <div className="max-w-5xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border-2 border-blue-100 flex flex-col md:flex-row min-h-[500px]">
            {/* Left Column: Light Blue Background with School Image and Blue Glow Text */}
            <div className="md:w-1/2 bg-blue-50 p-10 flex flex-col items-center justify-center text-center border-r border-blue-100 relative overflow-hidden">
               {/* Decorative background circle */}
              <div className="absolute -top-24 -left-24 w-64 h-64 bg-blue-100 rounded-full opacity-50 blur-3xl"></div>
              <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-200 rounded-full opacity-30 blur-3xl"></div>

              <div className="relative mb-10 transform hover:scale-105 transition-transform duration-500">
                <div className="absolute -inset-4 bg-blue-400/20 rounded-full blur-2xl animate-pulse"></div>
                <img 
                  src="https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=400&auto=format&fit=crop" 
                  className="relative w-40 h-40 md:w-56 md:h-56 object-cover rounded-full border-8 border-white shadow-2xl" 
                  alt="School Emblem Illustration" 
                />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-black mb-4 leading-tight glow-text text-blue-700 uppercase tracking-wider drop-shadow-md">
                TRƯỜNG PTDTBT<br/>TIỂU HỌC NẬM NGÁM
              </h2>
              
              <div className="w-16 h-1.5 bg-blue-600 rounded-full mb-6"></div>
              
              <p className="text-blue-800 font-bold text-lg max-w-xs mx-auto opacity-70 italic">
                Khơi nguồn sáng tạo - Kết nối tri thức
              </p>
              {/* New line for developer credit with underline */}
              <p className="text-blue-600 text-sm italic mt-auto pt-6 opacity-80 underline">
                Ứng dụng được phát triển bởi Trần Ngọc Tuấn
              </p>
            </div>
            
            {/* Right Column: Form */}
            <div className="md:w-1/2 p-8 md:p-12 bg-white flex flex-col justify-center">
              <div className="mb-10">
                <div className="inline-block px-4 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3 border border-blue-100">
                  Học sinh đăng nhập
                </div>
                <h3 className="text-3xl font-bold text-gray-800 mb-2">Xin chào!</h3>
                <p className="text-gray-500">Hãy điền thông tin để bắt đầu thử thách kiến thức của em.</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Họ và Tên Học Sinh</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400">
                      <i className="fas fa-user"></i>
                    </span>
                    <input 
                      type="text" 
                      className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 border-2 border-gray-100 focus:border-blue-400 focus:bg-white outline-none transition-all shadow-sm font-semibold text-gray-700"
                      placeholder="Ví dụ: Lò Văn A"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Khối học</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none">
                        <i className="fas fa-layer-group"></i>
                      </span>
                      <select 
                        className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 border-2 border-gray-100 focus:border-blue-400 focus:bg-white outline-none appearance-none transition-all shadow-sm font-semibold"
                        value={grade}
                        onChange={(e) => {
                          const g = Number(e.target.value) as Grade;
                          setGrade(g);
                          setClassName(CLASS_MAP[g][0]);
                        }}
                      >
                        {GRADES.map(g => <option key={g} value={g}>Khối {g}</option>)}
                      </select>
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        <i className="fas fa-chevron-down"></i>
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Lớp</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none">
                        <i className="fas fa-school"></i>
                      </span>
                      <select 
                        className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 border-2 border-gray-100 focus:border-blue-400 focus:bg-white outline-none appearance-none transition-all shadow-sm font-semibold"
                        value={className}
                        onChange={(e) => setClassName(e.target.value as ClassName)}
                      >
                        {CLASS_MAP[grade].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        <i className="fas fa-chevron-down"></i>
                      </span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleLoginSubmit} // Call new handler
                  className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 hover:shadow-2xl hover:translate-y-[-2px] transition-all flex items-center justify-center space-x-3"
                >
                  <span>Vào làm bài ngay</span>
                  <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === 'setup' && (
          <div className="max-w-2xl w-full mx-auto">
            <h2 className="text-3xl font-bold text-center mb-10 text-blue-900">Lựa chọn bài kiểm tra</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Subject */}
              <div className="bg-white p-6 rounded-3xl shadow-lg border-2 border-blue-50">
                <h3 className="text-lg font-bold mb-4 flex items-center text-blue-700">
                  <i className="fas fa-book-open mr-2"></i> Môn học
                </h3>
                <div className="space-y-3">
                  {['Toán', 'Tiếng Việt'].map(s => (
                    <button
                      key={s}
                      onClick={() => setSubject(s as Subject)}
                      className={`w-full py-4 px-6 rounded-2xl text-left font-semibold transition-all ${
                        subject === s ? 'bg-blue-600 text-white shadow-lg' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Period */}
              <div className="bg-white p-6 rounded-3xl shadow-lg border-2 border-blue-50">
                <h3 className="text-lg font-bold mb-4 flex items-center text-blue-700">
                  <i className="fas fa-calendar-alt mr-2"></i> Giai đoạn
                </h3>
                <div className="space-y-3">
                  {PERIODS.map(p => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p)}
                      className={`w-full py-4 px-6 rounded-2xl text-left font-semibold transition-all ${
                        period === p ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-10 flex space-x-4">
               <button 
                onClick={() => setScreen('login')}
                className="flex-1 py-4 bg-white border-2 border-gray-200 text-gray-500 rounded-2xl font-bold hover:bg-gray-50 transition-all"
              >
                Quay lại
              </button>
              <button 
                onClick={handleStartQuiz}
                className="flex-[2] py-4 bg-green-500 text-white rounded-2xl font-bold shadow-xl shadow-green-100 hover:bg-green-600 transform hover:scale-[1.02] transition-all"
              >
                Bắt đầu làm bài <i className="fas fa-play ml-2"></i>
              </button>
            </div>
          </div>
        )}

        {screen === 'quiz' && (
          <Quiz 
            questions={questions} 
            subject={subject} 
            grade={grade} 
            period={period}
            studentName={studentName}
            onComplete={onQuizComplete} 
          />
        )}

        {screen === 'result' && lastResult && (
          <div className="max-w-4xl w-full mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-2 border-blue-100">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center text-white">
                <p className="text-blue-100 text-sm font-bold uppercase tracking-widest mb-2">Chúc mừng em đã hoàn thành!</p>
                <h2 className="text-5xl font-black mb-2">{lastResult.score}/10</h2>
                <div className="flex justify-center space-x-2">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className={`fas fa-star ${i < Math.floor(lastResult.score / 2) ? 'text-yellow-300' : 'text-white/20'}`}></i>
                  ))}
                </div>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-gray-50 p-4 rounded-2xl text-center">
                    <p className="text-xs text-gray-500 font-bold mb-1">MÔN HỌC</p>
                    <p className="font-bold text-gray-800">{lastResult.subject}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl text-center">
                    <p className="text-xs text-gray-500 font-bold mb-1">CÂU ĐÚNG</p>
                    <p className="font-bold text-green-600">{lastResult.answers.filter(a => a.isCorrect).length} / 20</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl text-center">
                    <p className="text-xs text-gray-500 font-bold mb-1">GIAI ĐOẠN</p>
                    <p className="font-bold text-gray-800">{lastResult.period}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl text-center">
                    <p className="text-xs text-gray-500 font-bold mb-1">NGÀY THI</p>
                    <p className="font-bold text-gray-800">{lastResult.date.split(' ')[0]}</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 relative">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-blue-800 flex items-center">
                      <i className="fas fa-robot mr-3 text-blue-600"></i> Phân tích từ chuyên gia AI (Gemini)
                    </h3>
                    {lastResult.aiAnalysis && (
                      <button 
                        onClick={() => speakText(lastResult.aiAnalysis || '')}
                        className="bg-blue-200 hover:bg-blue-300 text-blue-800 text-sm font-semibold px-4 py-2 rounded-full transition-colors flex items-center"
                        title="Nghe phân tích"
                      >
                        <i className="fas fa-volume-up mr-2"></i> Đọc phân tích
                      </button>
                    )}
                  </div>
                  {lastResult.aiAnalysis ? (
                    <div className="prose prose-blue max-w-none text-gray-700 whitespace-pre-line">
                      {lastResult.aiAnalysis}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center p-10">
                      <div className="animate-pulse flex flex-col items-center">
                        <div className="h-4 bg-blue-200 rounded w-48 mb-4"></div>
                        <div className="h-4 bg-blue-200 rounded w-64 mb-4"></div>
                        <p className="text-blue-400 italic">Đang tải phân tích chuyên sâu...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-6 flex flex-col md:flex-row gap-4">
                <button 
                onClick={reset}
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all"
                >
                  Làm bài thi khác
                </button>
                <button 
                  onClick={() => setScreen('ranking')}
                  className="flex-1 py-4 bg-white border-2 border-blue-600 text-blue-600 rounded-2xl font-bold hover:bg-blue-50 transition-all"
                >
                  Xem bảng xếp hạng
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === 'ranking' && (
          <div className="max-w-4xl w-full mx-auto space-y-8 animate-in slide-in-from-bottom duration-500">
             <Ranking results={allResults} />
             <div className="flex justify-center">
               <button 
                onClick={() => setScreen('setup')}
                className="px-10 py-4 bg-blue-600 text-white rounded-full font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center"
               >
                 <i className="fas fa-chevron-left mr-3"></i> Quay lại trang chủ
               </button>
             </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-gray-400 text-sm">
        <p>&copy; 2024 Hệ thống Đánh giá Tiểu học KNTT. Tối ưu bởi Gemini AI cho Trường PTDTBT Tiểu học Nậm Ngám.</p>
      </footer>
    </div>
  );
};

export default App;