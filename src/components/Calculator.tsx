import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Sun, 
  Moon, 
  HelpCircle, 
  Crown, 
  ShieldAlert,
  ChevronRight,
  AlertCircle,
  HelpCircle as QuestionIcon,
  X
} from 'lucide-react';
import { synth } from './AudioSynth';

type PaywallScreenType = 'license' | 'complete-payment' | 'processing' | 'gateway-offline';

const formatExpression = (expr: string): string => {
  if (!expr || expr === '🔒 LOCKED') return '0';
  
  // Split expression by operators while retaining operators in the resulting array
  return expr.split(/([+−×÷%])/).map(part => {
    const trimmed = part.trim();
    if (!trimmed) return part;
    if (['+', '−', '×', '÷', '%'].includes(trimmed)) {
      return part;
    }
    
    // Format numeric parts with proper commas
    if (/^-?[0-9.]+$/.test(trimmed)) {
      const parts = trimmed.split('.');
      const integerPart = parseInt(parts[0], 10);
      if (!isNaN(integerPart)) {
        const formattedInt = integerPart.toLocaleString('en-US');
        const hasDecimalPoint = trimmed.includes('.');
        return hasDecimalPoint ? `${formattedInt}.${parts[1] || ''}` : formattedInt;
      }
    }
    return part;
  }).join('');
};

export default function Calculator() {
  const [expression, setExpression] = useState<string>('');
  const [lastExpression, setLastExpression] = useState<string>('');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [paywallOpen, setPaywallOpen] = useState<boolean>(false);
  const [paywallScreen, setPaywallScreen] = useState<PaywallScreenType>('license');
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  
  const [lastCalculatedPrice, setLastCalculatedPrice] = useState<string>('499');
  const [activeEasterEgg, setActiveEasterEgg] = useState<string>('');
  
  // Processing loading state
  const [processingIndex, setProcessingIndex] = useState<number>(0);
  const [processingProgress, setProcessingProgress] = useState<number>(0);

  // Background animated gradient elements
  const orbs = [
    { x: '10%', y: '15%', size: '550px', color: 'from-purple-600/20 to-indigo-600/10 blur-[130px]' },
    { x: '75%', y: '5%', size: '650px', color: 'from-indigo-600/25 to-pink-500/10 blur-[160px]' },
    { x: '45%', y: '65%', size: '320px', color: 'from-amber-500/15 to-orange-500/5 blur-[110px]' },
  ];

  const easterEggs = [
    "Your answer has been encrypted for security.",
    "Only Premium users may legally know this number.",
    "Numbers are expensive this quarter.",
    "This calculation exceeded the free mathematics quota.",
    "Result protected under International Arithmetic Copyright.",
    "Digit 7 is currently in high demand.",
    "Our AI is emotionally attached to your answer."
  ];

  const processingMessages = [
    "Connecting to Global Mathematics Server...",
    "Generating Ownership Certificate...",
    "Reserving exclusive rights to your calculation...",
    "Verifying numerical authenticity...",
    "Contacting International Association of Numbers...",
    "Finalizing payment..."
  ];

  // Keypress event listener for accessibility keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      
      if (key === 'Escape') {
        if (paywallOpen) {
          closePaywallAndGoBack();
          return;
        }
        if (aboutOpen) {
          setAboutOpen(false);
          return;
        }
      }

      if (paywallOpen || aboutOpen) return;
      
      if (/[0-9]/.test(key)) {
        handleInput(key);
      } else if (['+', '-', '*', '/'].includes(key)) {
        let op = key;
        if (key === '*') op = '×';
        if (key === '/') op = '÷';
        if (key === '-') op = '−';
        handleInput(op);
      } else if (key === 'Enter' || key === '=') {
        handleEquals();
      } else if (key === 'Backspace') {
        handleBackspace();
      } else if (key.toLowerCase() === 'c') {
        handleClear();
      } else if (key === '.') {
        handleInput('.');
      } else if (key === '%') {
        handleInput('%');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expression, paywallOpen, aboutOpen, soundEnabled]);

  const playClickSound = () => {
    if (soundEnabled) {
      synth.playClick();
    }
  };

  const playFanfareSound = () => {
    if (soundEnabled) {
      synth.playPremiumFanfare();
    }
  };

  const playErrorSound = () => {
    if (soundEnabled) {
      synth.playError();
    }
  };

  const handleInput = (val: string) => {
    playClickSound();
    
    // Clear display lock on typing numbers
    if (expression === '🔒 LOCKED') {
      setExpression(val);
      return;
    }

    // Standard operator formatting
    if (['+', '−', '×', '÷'].includes(val)) {
      if (expression === '' || expression === '🔒 LOCKED') return;
      
      // Replace last operator if clicked twice
      if (expression.trimEnd().endsWith('+') || expression.trimEnd().endsWith('−') || expression.trimEnd().endsWith('×') || expression.trimEnd().endsWith('÷')) {
        setExpression(expression.trimEnd().slice(0, -1) + val + ' ');
        return;
      }
      setExpression(expression + ' ' + val + ' ');
      return;
    }

    if (expression.length > 22) return;
    setExpression(expression + val);
  };

  const handleClear = () => {
    playClickSound();
    setExpression('');
  };

  const handleBackspace = () => {
    playClickSound();
    if (expression === '🔒 LOCKED') {
      setExpression('');
      return;
    }
    if (expression.endsWith(' ')) {
      setExpression(expression.slice(0, -3));
    } else {
      setExpression(expression.slice(0, -1));
    }
  };

  const handleToggleSign = () => {
    playClickSound();
    if (expression === '' || expression === '🔒 LOCKED') return;
    
    if (/^-?[0-9.]+$/.test(expression)) {
      if (expression.startsWith('-')) {
        setExpression(expression.slice(1));
      } else {
        setExpression('-' + expression);
      }
    } else {
      alert("Sign toggling for complex expressions requires 'Enterprise Signage License' ($49/mo). Try a single digit first!");
    }
  };

  const handlePercent = () => {
    handleInput('%');
  };

  const handleEquals = () => {
    if (expression === '' || expression === '🔒 LOCKED') return;
    playClickSound();
    
    try {
      let sanitized = expression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/%/g, '/100');
      
      if (!/^[0-9+\-*/().\s%]+$/.test(sanitized)) {
        playErrorSound();
        setExpression('Error');
        return;
      }

      const trimmed = sanitized.trim();
      if (['+', '-', '*', '/'].includes(trimmed.slice(-1))) {
        playErrorSound();
        return;
      }

      // Calculate answer to use as the exact dynamic price
      const calcResult = new Function(`return (${sanitized})`)();
      let formattedPrice = '499';
      if (calcResult !== undefined && !isNaN(calcResult) && isFinite(calcResult)) {
        formattedPrice = Number.isInteger(calcResult) 
          ? calcResult.toLocaleString('en-US') 
          : parseFloat(calcResult.toFixed(6)).toLocaleString('en-US');
      }

      // Record state
      setLastExpression(expression);
      setLastCalculatedPrice(formattedPrice);
      setActiveEasterEgg(easterEggs[Math.floor(Math.random() * easterEggs.length)]);
      
      // Open paywall at original screen
      setPaywallScreen('license');
      setPaywallOpen(true);
    } catch (err) {
      playErrorSound();
      setExpression('Error');
    }
  };

  // Launch fake payment sequence
  const startPaymentProcessing = () => {
    playClickSound();
    setPaywallScreen('processing');
    setProcessingIndex(0);
    setProcessingProgress(0);

    // Message interval
    const msgInterval = setInterval(() => {
      setProcessingIndex(idx => {
        if (idx < processingMessages.length - 1) {
          return idx + 1;
        } else {
          clearInterval(msgInterval);
          return idx;
        }
      });
    }, 1200);

    // Progress interval
    const progInterval = setInterval(() => {
      setProcessingProgress(p => {
        if (p >= 100) {
          clearInterval(progInterval);
          setTimeout(() => {
            playErrorSound();
            setPaywallScreen('gateway-offline');
          }, 400);
          return 100;
        }
        return p + 1.25;
      });
    }, 80);
  };

  // Safe reset back to calculator
  const closePaywallAndGoBack = () => {
    playClickSound();
    setPaywallOpen(false);
    setExpression('🔒 LOCKED');
  };

  return (
    <div className={`min-h-screen relative flex flex-col items-center justify-start p-4 transition-all duration-700 font-sans select-none overflow-x-hidden ${
      isDark ? 'bg-[#050505] text-white' : 'bg-[#fafafd] text-gray-900'
    }`}>
      
      {/* Background Animated Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {orbs.map((orb, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full bg-gradient-to-r ${orb.color}`}
            style={{
              width: orb.size,
              height: orb.size,
              left: orb.x,
              top: orb.y,
            }}
            animate={{
              x: [0, 45, -35, 0],
              y: [0, -55, 45, 0],
              scale: [1, 1.06, 0.94, 1],
            }}
            transition={{
              duration: 22 + i * 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Main App Container */}
      <main className="w-full max-w-md z-10 flex flex-col items-center pt-8 md:pt-14">
        
        {/* Top Header Branding (Luxury AI Corporation Style) */}
        <header className="text-center mb-6 flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border shadow-sm bg-amber-500/10 text-amber-500 border-amber-500/25">
            <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
            <span>Ashwani Intelligence™ Special</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-wider mt-1 bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
            AISC GENERAL MATHEMATICS
          </h1>
          <p className={`text-[10px] uppercase tracking-[0.25em] font-medium ${isDark ? 'text-white/40' : 'text-gray-400'}`}>
            Enterprise Quantum Computation • Certified 256-Bit Accuracy
          </p>
        </header>

        {/* The Glassmorphic Calculator Frame */}
        <div className="relative w-full">
          
          <motion.div
            id="calculator-glass-body"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              scale: paywallOpen ? 0.94 : 1,
              filter: paywallOpen ? 'blur(8px)' : 'blur(0px)'
            }}
            transition={{ type: 'spring', damping: 22, stiffness: 120 }}
            className={`w-full relative rounded-[40px] overflow-hidden p-6 border transition-all duration-500 ${
              isDark 
                ? 'bg-white/5 backdrop-blur-3xl border-white/10 shadow-2xl' 
                : 'bg-black/[0.03] backdrop-blur-3xl border-black/10 shadow-2xl'
            } ${paywallOpen ? 'pointer-events-none' : ''}`}
          >
            {/* Internal Utilities (Sound & Theme switches) */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <button 
                  id="sound-toggle"
                  onClick={() => {
                    setSoundEnabled(!soundEnabled);
                    if(!soundEnabled) {
                      setTimeout(() => synth.playClick(), 50);
                    }
                  }}
                  className={`p-2.5 rounded-xl border transition-all duration-300 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                    soundEnabled 
                      ? 'bg-amber-500/15 border-amber-500/20 text-amber-400 hover:bg-amber-500/25' 
                      : isDark 
                        ? 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10' 
                        : 'bg-black/5 border-black/5 text-black/40 hover:bg-black/10'
                  }`}
                  title={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
                  aria-label={soundEnabled ? "Mute interface feedback sounds" : "Unmute interface feedback sounds"}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                <button 
                  id="theme-toggle"
                  onClick={() => {
                    playClickSound();
                    setIsDark(!isDark);
                  }}
                  className={`p-2.5 rounded-xl border transition-all duration-300 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                    isDark 
                      ? 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10 hover:text-white' 
                      : 'bg-black/5 border-black/5 text-black/60 hover:bg-black/10 hover:text-black'
                  }`}
                  title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  aria-label={isDark ? "Switch to light visual aesthetic" : "Switch to dark visual aesthetic"}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-500/85 animate-pulse" />
                <span className={`text-[10px] font-bold tracking-wider uppercase text-amber-500`}>
                  AISC-ACTIVE
                </span>
              </div>
            </div>

            {/* Calculator Display */}
            <div 
              aria-live="polite"
              className={`rounded-[24px] p-6 mb-5 flex flex-col items-end justify-between min-h-[140px] border transition-all duration-300 ${
                isDark 
                  ? 'bg-black/40 border-white/5 text-white' 
                  : 'bg-white/60 border-black/5 text-black'
              }`}
            >
              {/* Expression Log */}
              <div className="w-full overflow-hidden text-right whitespace-nowrap scrollbar-none">
                <span className={`text-base font-mono tracking-tight font-medium ${isDark ? 'text-white/40' : 'text-black/40'}`}>
                  {expression === '🔒 LOCKED' ? lastExpression : (expression || '0')}
                </span>
              </div>

              {/* Major Display Output - ALWAYS Locked for results */}
              <div className="w-full flex items-center justify-end overflow-hidden text-right py-1">
                {expression === '🔒 LOCKED' ? (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-end gap-1 text-amber-500 font-semibold"
                  >
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-amber-500 animate-bounce" />
                      <span className="tracking-wider uppercase text-xs">RESULT BLOCKED</span>
                    </div>
                    <span className="text-[8px] text-white/40 tracking-widest uppercase text-right leading-tight max-w-[240px]">
                      Ashwani Intelligence Premium™ required to unlock answer file
                    </span>
                  </motion.div>
                ) : (
                  <div className="flex items-center gap-1">
                    <span className={`font-light tracking-tight transition-all duration-200 ${
                      expression.length > 15 ? 'text-2xl' : expression.length > 10 ? 'text-4xl' : 'text-6xl'
                    }`}>
                      {formatExpression(expression)}
                    </span>
                    {expression !== '' && (
                      <motion.div
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="w-[3px] h-10 bg-amber-500"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic bottom branding status */}
              <div className="w-full flex justify-between items-center text-[9px] text-white/30 tracking-tight">
                <span>Certified Equation</span>
                <span>Enterprise Arithmetic</span>
              </div>
            </div>

            {/* Calculator Buttons Grid */}
            <div className="grid grid-cols-4 gap-3">
              {/* Row 1 */}
              <button
                id="btn-ac"
                onClick={handleClear}
                className={`h-16 rounded-2xl font-semibold text-lg transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-white/10 border-white/10 text-white hover:bg-white/15' 
                    : 'bg-black/5 border-black/5 text-gray-800 hover:bg-black/10'
                }`}
                aria-label="Clear calculations"
              >
                C
              </button>
              <button
                id="btn-plus-minus"
                onClick={handleToggleSign}
                className={`h-16 rounded-2xl font-semibold text-lg transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-white/10 border-white/10 text-white hover:bg-white/15' 
                    : 'bg-black/5 border-black/5 text-gray-800 hover:bg-black/10'
                }`}
                aria-label="Toggle mathematical sign"
              >
                ±
              </button>
              <button
                id="btn-percent"
                onClick={handlePercent}
                className={`h-16 rounded-2xl font-semibold text-lg transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-white/10 border-white/10 text-white hover:bg-white/15' 
                    : 'bg-black/5 border-black/5 text-gray-800 hover:bg-black/10'
                }`}
                aria-label="Percent coefficient"
              >
                %
              </button>
              <button
                id="btn-divide"
                onClick={() => handleInput('÷')}
                className={`h-16 rounded-2xl font-semibold text-2xl transition-all duration-150 active:scale-95 flex items-center justify-center border focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-amber-500/20 border-amber-500/20 text-amber-500 hover:bg-amber-500/30' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-600 hover:bg-amber-500/20'
                }`}
                aria-label="Division operator"
              >
                ÷
              </button>

              {/* Row 2 */}
              {['7', '8', '9'].map(num => (
                <button
                  key={num}
                  id={`btn-${num}`}
                  onClick={() => handleInput(num)}
                  className={`h-16 rounded-2xl font-normal text-xl transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                    isDark 
                      ? 'bg-white/5 border-white/5 text-white hover:bg-white/10' 
                      : 'bg-black/[0.03] border-black/[0.04] text-gray-800 hover:bg-black/[0.06]'
                  }`}
                  aria-label={`Digit ${num}`}
                >
                  {num}
                </button>
              ))}
              <button
                id="btn-multiply"
                onClick={() => handleInput('×')}
                className={`h-16 rounded-2xl font-semibold text-2xl transition-all duration-150 active:scale-95 flex items-center justify-center border focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-amber-500/20 border-amber-500/20 text-amber-500 hover:bg-amber-500/30' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-600 hover:bg-amber-500/20'
                }`}
                aria-label="Multiplication operator"
              >
                ×
              </button>

              {/* Row 3 */}
              {['4', '5', '6'].map(num => (
                <button
                  key={num}
                  id={`btn-${num}`}
                  onClick={() => handleInput(num)}
                  className={`h-16 rounded-2xl font-normal text-xl transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                    isDark 
                      ? 'bg-white/5 border-white/5 text-white hover:bg-white/10' 
                      : 'bg-black/[0.03] border-black/[0.04] text-gray-800 hover:bg-black/[0.06]'
                  }`}
                  aria-label={`Digit ${num}`}
                >
                  {num}
                </button>
              ))}
              <button
                id="btn-subtract"
                onClick={() => handleInput('−')}
                className={`h-16 rounded-2xl font-semibold text-2xl transition-all duration-150 active:scale-95 flex items-center justify-center border focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-amber-500/20 border-amber-500/20 text-amber-500 hover:bg-amber-500/30' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-600 hover:bg-amber-500/20'
                }`}
                aria-label="Subtraction operator"
              >
                -
              </button>

              {/* Row 4 */}
              {['1', '2', '3'].map(num => (
                <button
                  key={num}
                  id={`btn-${num}`}
                  onClick={() => handleInput(num)}
                  className={`h-16 rounded-2xl font-normal text-xl transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                    isDark 
                      ? 'bg-white/5 border-white/5 text-white hover:bg-white/10' 
                      : 'bg-black/[0.03] border-black/[0.04] text-gray-800 hover:bg-black/[0.06]'
                  }`}
                  aria-label={`Digit ${num}`}
                >
                  {num}
                </button>
              ))}
              <button
                id="btn-add"
                onClick={() => handleInput('+')}
                className={`h-16 rounded-2xl font-semibold text-2xl transition-all duration-150 active:scale-95 flex items-center justify-center border focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-amber-500/20 border-amber-500/20 text-amber-500 hover:bg-amber-500/30' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-600 hover:bg-amber-500/20'
                }`}
                aria-label="Addition operator"
              >
                +
              </button>

              {/* Row 5 */}
              <button
                id="btn-0"
                onClick={() => handleInput('0')}
                className={`h-16 col-span-2 rounded-2xl font-normal text-xl transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-white/5 border-white/5 text-white hover:bg-white/10' 
                    : 'bg-black/[0.03] border-black/[0.04] text-gray-800 hover:bg-black/[0.06]'
                }`}
                aria-label="Digit 0"
              >
                0
              </button>
              <button
                id="btn-decimal"
                onClick={() => handleInput('.')}
                className={`h-16 rounded-2xl font-normal text-xl transition-all duration-150 active:scale-95 flex items-center justify-center border shadow-sm focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                  isDark 
                    ? 'bg-white/5 border-white/5 text-white hover:bg-white/10' 
                    : 'bg-black/[0.03] border-black/[0.04] text-gray-800 hover:bg-black/[0.06]'
                }`}
                aria-label="Decimal point"
              >
                .
              </button>
              <button
                id="btn-equals"
                onClick={handleEquals}
                className="h-16 rounded-2xl font-bold text-2xl transition-all duration-150 active:scale-95 flex items-center justify-center bg-amber-500 text-black shadow-lg hover:bg-amber-400 cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                aria-label="Request dynamic computation license output"
              >
                =
              </button>
            </div>

            <div className="text-center mt-5 text-[9px] text-white/20 tracking-tight">
              Designed by Ashwani Intelligence Labs • Assembly required.
            </div>
          </motion.div>

          {/* Premium Frosted Glass Paywall Popup State machine */}
          <AnimatePresence>
            {paywallOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', damping: 25, stiffness: 150 }}
                className="absolute inset-x-[-12px] md:inset-x-[-40px] top-4 z-50 bg-[#0c0d12]/95 backdrop-blur-3xl border border-white/15 rounded-[32px] p-8 md:p-10 shadow-[0_30px_120px_rgba(0,0,0,0.95)] text-white flex flex-col justify-between"
              >
                {/* SCREEN 1: License Offering */}
                {paywallScreen === 'license' && (
                  <div className="text-center space-y-4">
                    {/* Locked Golden Ring Icon */}
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.5)] mb-4 animate-bounce">
                      <span className="text-3xl" role="img" aria-label="Padlock emoji indicating locked result">🔒</span>
                    </div>
                    
                    <h2 className="text-3xl font-extrabold tracking-tight">Purchase Your Result™</h2>
                    <p className="text-white/70 text-sm leading-relaxed max-w-sm mx-auto">
                      We've already calculated your answer.<br/>
                      Purchase ownership rights to unlock it.
                    </p>

                    {/* Hilarious Dynamic Easter Egg Banner */}
                    <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-3 text-amber-300 text-xs font-semibold tracking-wide italic">
                      " {activeEasterEgg} "
                    </div>

                    {/* License Feature Checklist */}
                    <div className="py-5 grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-4 text-left border-y border-white/10 my-4 text-xs">
                      <div className="flex items-center space-x-2.5">
                        <span className="text-amber-400 font-extrabold" aria-hidden="true">✔</span>
                        <span className="text-white/80">Right to know this answer</span>
                      </div>
                      <div className="flex items-center space-x-2.5">
                        <span className="text-amber-400 font-extrabold" aria-hidden="true">✔</span>
                        <span className="text-white/80">Unlimited viewing*</span>
                      </div>
                      <div className="flex items-center space-x-2.5">
                        <span className="text-amber-400 font-extrabold" aria-hidden="true">✔</span>
                        <span className="text-white/80">Certified by Ashwani Intelligence Labs</span>
                      </div>
                      <div className="flex items-center space-x-2.5">
                        <span className="text-amber-400 font-extrabold" aria-hidden="true">✔</span>
                        <span className="text-white/80">Enterprise Arithmetic Standard</span>
                      </div>
                      <div className="flex items-center space-x-2.5">
                        <span className="text-amber-400 font-extrabold" aria-hidden="true">✔</span>
                        <span className="text-white/80">Numerically Verified Ownership</span>
                      </div>
                      <div className="flex items-center space-x-2.5">
                        <span className="text-amber-400 font-extrabold" aria-hidden="true">✔</span>
                        <span className="text-white/80">Licensed Mathematics</span>
                      </div>
                    </div>

                    {/* Dynamic Pricing display based EXACTLY on calculated answer */}
                    <div className="bg-white/5 rounded-2xl p-5 border border-white/10 mb-6 text-left">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="text-[10px] text-amber-400 uppercase tracking-widest font-black">Answer Access License</div>
                          <div className="text-base font-bold text-white mt-0.5">Ashwani Intelligence Premium™</div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-black text-amber-400 italic">${lastCalculatedPrice}</div>
                          <div className="text-[9px] text-white/30">Lifetime ownership of this answer</div>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <button
                      id="buy-premium-button"
                      onClick={() => {
                        playClickSound();
                        setPaywallScreen('complete-payment');
                      }}
                      className="w-full py-4 bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 text-black font-black rounded-2xl text-base hover:brightness-110 active:scale-[0.98] transition-all duration-150 shadow-lg cursor-pointer text-center focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                    >
                      Buy Premium — ${lastCalculatedPrice}
                    </button>
                    
                    <div className="flex gap-4">
                      <button
                        id="maybe-later-button"
                        onClick={closePaywallAndGoBack}
                        className="flex-1 py-2 text-white/40 text-xs font-semibold hover:text-white/60 cursor-pointer focus-visible:ring-1 focus-visible:ring-white/25 focus-visible:outline-none"
                      >
                        Maybe Later
                      </button>
                      
                      <button
                        id="go-back-button"
                        onClick={closePaywallAndGoBack}
                        className="flex-1 py-2 text-amber-500/80 text-xs font-bold hover:text-amber-400 cursor-pointer focus-visible:ring-1 focus-visible:ring-amber-400 focus-visible:outline-none"
                      >
                        Go Back
                      </button>
                    </div>

                    <p className="text-[9px] text-white/20 pt-4 border-t border-white/5 leading-relaxed">
                      By continuing, you agree that mathematics isn't free anymore. One-time licensing fee. Results sold separately.*
                    </p>
                  </div>
                )}

                {/* SCREEN 2: Complete Payment confirmation */}
                {paywallScreen === 'complete-payment' && (
                  <div className="text-center space-y-5">
                    <div className="mx-auto w-14 h-14 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-400 animate-pulse">
                      <Sparkles className="w-7 h-7" aria-hidden="true" />
                    </div>

                    <h2 className="text-2xl font-black tracking-tight text-white">Complete Payment</h2>
                    
                    <p className="text-white/80 text-sm leading-relaxed max-w-sm mx-auto">
                      To purchase ownership of this mathematical result, please complete your payment of{' '}
                      <span className="font-extrabold text-amber-400 text-lg">${lastCalculatedPrice}</span>.
                    </p>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-left text-white/75 space-y-2 max-w-sm mx-auto">
                      <div className="flex justify-between border-b border-white/5 pb-1">
                        <span>Merchant:</span>
                        <span className="font-semibold text-white">Ashwani Intelligence Labs</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1">
                        <span>Licensing Authority:</span>
                        <span className="font-semibold text-white">International Number Reserve</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Charge:</span>
                        <span className="font-extrabold text-amber-400">${lastCalculatedPrice}</span>
                      </div>
                    </div>

                    <p className="text-xs text-white/55 italic">
                      Your payment will be securely processed by Ashwani Intelligence Labs.
                    </p>

                    <button
                      id="pay-now-button"
                      onClick={startPaymentProcessing}
                      className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-2xl text-base transition-all duration-150 active:scale-[0.98] shadow-lg cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                    >
                      Pay Now — ${lastCalculatedPrice}
                    </button>

                    <button
                      id="cancel-payment-button"
                      onClick={() => {
                        playClickSound();
                        setPaywallScreen('license');
                      }}
                      className="w-full py-2 text-white/40 text-xs font-semibold hover:text-white/60 cursor-pointer focus-visible:ring-1 focus-visible:ring-white/25 focus-visible:outline-none"
                    >
                      Go Back
                    </button>
                  </div>
                )}

                {/* SCREEN 3: Animated Server processing loading sequence */}
                {paywallScreen === 'processing' && (
                  <div className="text-center py-8 space-y-6">
                    <div className="relative w-20 h-20 mx-auto">
                      {/* Rotating spinning halo */}
                      <div className="absolute inset-0 rounded-full border-4 border-amber-500/10 border-t-amber-500 animate-spin" />
                      {/* Bouncing lightning inside */}
                      <div className="absolute inset-3 rounded-full bg-amber-500/15 flex items-center justify-center animate-pulse">
                        <Lock className="w-7 h-7 text-amber-400" aria-hidden="true" />
                      </div>
                    </div>

                    {/* Message sequence fades */}
                    <div className="h-14 flex items-center justify-center px-4">
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={processingIndex}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-base font-bold text-white tracking-tight"
                        >
                          {processingMessages[processingIndex]}
                        </motion.p>
                      </AnimatePresence>
                    </div>

                    <div className="text-xs text-white/50 max-w-xs mx-auto">
                      Encrypting output parameters under International Arithmetic Copyright law.
                    </div>

                    {/* High-fidelity Progress bar */}
                    <div className="w-full max-w-xs mx-auto bg-white/5 border border-white/10 h-2.5 rounded-full overflow-hidden relative">
                      <div 
                        className="bg-gradient-to-r from-amber-400 to-amber-600 h-full rounded-full transition-all duration-100 ease-out"
                        style={{ width: `${processingProgress}%` }}
                      />
                    </div>
                    
                    <span className="block text-xs font-mono font-medium text-amber-400 tracking-widest uppercase">
                      SECURE CONNECTION: {Math.min(100, Math.floor(processingProgress))}%
                    </span>
                  </div>
                )}

                {/* SCREEN 4: Terminal Offline Failure */}
                {paywallScreen === 'gateway-offline' && (
                  <div className="text-center space-y-5 py-4">
                    <div className="mx-auto w-16 h-16 bg-red-500/15 border border-red-500/35 rounded-full flex items-center justify-center text-red-400 animate-pulse">
                      <ShieldAlert className="w-8 h-8" aria-hidden="true" />
                    </div>

                    <h2 className="text-2xl font-black text-white tracking-tight">Payment Gateway Offline</h2>
                    
                    <p className="text-white/70 text-sm leading-relaxed max-w-sm mx-auto">
                      Our finance department is currently negotiating with mathematics.
                    </p>

                    <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-4 text-xs font-mono text-red-300 text-left max-w-xs mx-auto space-y-1">
                      <div>[ERROR] GATEWAY_TIMEOUT_STATUS_503</div>
                      <div>[DETAILS] Mathematical constant 'pi' is volatile today.</div>
                      <div>[ADVICE] Try again when digits cool down.</div>
                    </div>

                    <button
                      id="try-again-button"
                      onClick={() => {
                        playClickSound();
                        setPaywallScreen('complete-payment');
                      }}
                      className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black rounded-2xl text-base transition-all duration-150 active:scale-[0.98] shadow-lg cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                    >
                      Try Again
                    </button>

                    <button
                      id="go-back-calc-button"
                      onClick={closePaywallAndGoBack}
                      className="w-full py-2 text-white/40 text-xs font-semibold hover:text-white/60 cursor-pointer focus-visible:ring-1 focus-visible:ring-white/25 focus-visible:outline-none"
                    >
                      Go Back
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* About AISC Frosted Glass Modal */}
        <AnimatePresence>
          {aboutOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
              onClick={() => setAboutOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 180 }}
                className={`w-full max-w-lg rounded-[32px] border p-6 md:p-8 shadow-[0_30px_120px_rgba(0,0,0,0.85)] relative flex flex-col max-h-[85vh] ${
                  isDark 
                    ? 'bg-[#0c0d12]/95 border-white/10 text-white' 
                    : 'bg-[#fafafd]/95 border-black/10 text-gray-900 shadow-2xl'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Top Header */}
                <div className={`flex items-center justify-between border-b pb-4 mb-6 ${isDark ? 'border-white/10' : 'border-black/10'}`}>
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h2 className="text-xl font-extrabold tracking-tight">
                      About AISC
                    </h2>
                  </div>
                  <button
                    id="close-about-button"
                    onClick={() => { playClickSound(); setAboutOpen(false); }}
                    className={`p-2 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none ${
                      isDark 
                        ? 'hover:bg-white/10 text-white/70 hover:text-white' 
                        : 'hover:bg-black/5 text-gray-500 hover:text-black'
                    }`}
                    aria-label="Close About details"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content Sections */}
                <div className="space-y-6 text-sm leading-relaxed pr-1 overflow-y-auto max-h-[55vh] scrollbar-thin">
                  
                  {/* Section 1 */}
                  <div className="space-y-2">
                    <h3 className={`font-bold text-base flex items-center gap-2 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      <span>✨</span> What is AISC?
                    </h3>
                    <p className={isDark ? 'text-white/80' : 'text-gray-700'}>
                      The <strong>Ashwani Intelligence™ Special Calculator (AISC)</strong> is an ultra-premium, high-fidelity mathematical instrument designed to run zero-gravity calculations. Encased in beautiful Apple-inspired glassmorphism, it parodies aggressive corporate monetization strategies, SaaS paywalls, and aggressive upselling tactics found in modern digital products.
                    </p>
                  </div>

                  {/* Section 2 */}
                  <div className="space-y-2">
                    <h3 className={`font-bold text-base flex items-center gap-2 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      <span>💰</span> Why does the premium price equal the answer?
                    </h3>
                    <p className={isDark ? 'text-white/80' : 'text-gray-700'}>
                      AISC introduces the groundbreaking <strong>Result-Based Dynamic Pricing</strong> system: the exact monetary value required to purchase lifetime rights to view your calculated answer is equal to the result itself. If you calculate <code className="font-mono bg-white/5 px-1.5 py-0.5 rounded">2 + 2</code>, your premium fee is a modest <code className="text-amber-400 font-bold">$4</code>. If you multiply large values, your calculation cost reaches millions. The math is complete, but it is held hostage until you buy!
                    </p>
                  </div>

                  {/* Section 3 */}
                  <div className="space-y-2">
                    <h3 className={`font-bold text-base flex items-center gap-2 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      <span>😂</span> Why was this built?
                    </h3>
                    <p className={isDark ? 'text-white/80' : 'text-gray-700'}>
                      In a world filled with paywalled features, subscription exhaustion, and popups asking for your credit card to do basic tasks, AISC stands as a loving, interactive satire. It highlights how absurd everyday utilities would feel if they were run by venture-backed startups trying to optimize quarter earnings.
                    </p>
                  </div>

                  {/* Section 4 */}
                  <div className="space-y-2">
                    <h3 className={`font-bold text-base flex items-center gap-2 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      <span>🎨</span> Design Philosophy
                    </h3>
                    <p className={isDark ? 'text-white/80' : 'text-gray-700'}>
                      Crafted to echo the elite hardware and software aesthetic of premium personal devices (like Apple Vision Pro panel UI and clean macOS controls), we pair Inter and Space Grotesk typefaces with high-performance glass shadows, custom color gradients, tactile audio synthesizers, and seamless motion.
                    </p>
                  </div>

                  {/* Section 5 */}
                  <div className="space-y-2">
                    <h3 className="font-bold text-base flex items-center gap-2 text-amber-500">
                      <span>⚠️</span> Interactive Parody Notice
                    </h3>
                    <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${isDark ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-amber-50/70 border-amber-200 text-amber-800'}`}>
                      This application is strictly educational satire, parody, and entertainment. <strong>No real financial charges, credit card inputs, or payment processing occur</strong> at any point. All loading sequences, certificates of math ownership, and offline gateways are simulated jokes. No actual results are sent or exposed.
                    </div>
                  </div>

                  {/* Section 6 */}
                  <div className="space-y-2 pb-2">
                    <h3 className={`font-bold text-base flex items-center gap-2 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      <span>❓</span> Frequently Asked Questions
                    </h3>
                    <div className="space-y-3 pl-1">
                      <div>
                        <p className={`font-bold text-xs ${isDark ? 'text-white' : 'text-gray-900'}`}>Q: If I try to pay, will I actually see the calculation result?</p>
                        <p className={`text-xs ${isDark ? 'text-white/70' : 'text-gray-600'}`}>A: No, the system simulates a payment gateway offline timeout error ("pi is volatile today"), safely retaining the mathematical lock and keeping the joke intact!</p>
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${isDark ? 'text-white' : 'text-gray-900'}`}>Q: Can I get an Enterprise discount?</p>
                        <p className={`text-xs ${isDark ? 'text-white/70' : 'text-gray-600'}`}>A: Only if you purchase the 'Corporate Multi-User Infinite Addition' tier starting at $2.5 Million.</p>
                      </div>
                      <div>
                        <p className={`font-bold text-xs ${isDark ? 'text-white' : 'text-gray-900'}`}>Q: Who created this mathematical masterpiece?</p>
                        <p className={`text-xs ${isDark ? 'text-white/70' : 'text-gray-600'}`}>A: Engineered with extreme dedication to premium satire by Ashwani Intelligence Labs.</p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Footer inside the modal */}
                <div className={`mt-6 pt-4 border-t text-center ${isDark ? 'border-white/10' : 'border-black/10'}`}>
                  <button
                    id="close-about-modal-btn"
                    onClick={() => { playClickSound(); setAboutOpen(false); }}
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-2xl text-xs transition-all duration-150 active:scale-[0.98] shadow-md cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                  >
                    Return to Calculator
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* New Elegant Apple-Inspired Footer */}
        <footer className="w-full max-w-md mt-12 mb-8 text-center px-4">
          <div className={`w-full h-[1px] my-6 ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />
          
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-semibold">
            <button
              id="footer-about-link"
              onClick={() => { playClickSound(); setAboutOpen(true); }}
              className={`cursor-pointer transition-colors duration-200 ${
                isDark ? 'text-white/50 hover:text-amber-400' : 'text-gray-500 hover:text-amber-600'
              }`}
            >
              About
            </button>
            <span className={isDark ? 'text-white/20' : 'text-black/20'}>•</span>
            <button
              id="footer-privacy-link"
              onClick={() => {
                playClickSound();
                alert("Privacy Policy: We do not collect or save any of your numbers. Division by zero remains confidential. All processing is transient inside your state of mind.");
              }}
              className={`cursor-pointer transition-colors duration-200 ${
                isDark ? 'text-white/50 hover:text-amber-400' : 'text-gray-500 hover:text-amber-600'
              }`}
            >
              Privacy
            </button>
            <span className={isDark ? 'text-white/20' : 'text-black/20'}>•</span>
            <a
              id="footer-instagram-link"
              href="https://www.instagram.com/ashwani_44/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClickSound()}
              className={`transition-colors duration-200 ${
                isDark ? 'text-white/50 hover:text-amber-400' : 'text-gray-500 hover:text-amber-600'
              }`}
            >
              Instagram
            </a>
            <span className={isDark ? 'text-white/20' : 'text-black/20'}>•</span>
            <span className={isDark ? 'text-white/40 font-medium' : 'text-gray-500 font-medium'}>
              Made with ❤️ by Ashwani Intelligence Labs
            </span>
          </div>
          
          <div className={`text-[10px] mt-3 font-medium tracking-wide ${isDark ? 'text-white/25' : 'text-gray-400'}`}>
            © 2026 Ashwani Intelligence™ • Arithmetic as a Service
          </div>
        </footer>

      </main>
    </div>
  );
}
