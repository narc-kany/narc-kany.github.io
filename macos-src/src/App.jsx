import { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import PowerScreen from "./layouts/PowerScreen";
import { useAppStore } from "./store/Appstore";
import { exitToPortfolio } from "./exit";

// Opened on its own (from /apps/): an exit that works before unlocking. Inside the portfolio
// overlay the page's own ✕ does this, so nothing is drawn here.
function StandaloneExit() {
  if (window.parent !== window) return null;
  return (
    <button
      type="button"
      id="exit-standalone"
      onClick={exitToPortfolio}
      className="absolute top-3 left-4 z-[70] px-3 h-7 rounded-full text-[12px] text-white/85 hover:text-white bg-black/35 hover:bg-black/55 border border-white/25 backdrop-blur-md cursor-pointer"
    >
      Exit to Portfolio
    </button>
  );
}

// Fetched at once; the boot screen holds at 100% until it has arrived, so it fades into the
// lock screen rather than into a black loading frame.
const lockChunk = import("./layouts/LockScreen");
const LockScreen = lazy(() => lockChunk);
const SetupScreen = lazy(() => import("./layouts/SetupScreen"));
const RegionScreen = lazy(() => import("./layouts/RegionScreen"));
const WrittenScreen = lazy(() => import("./layouts/WrittenScreen"));
const TimezoneScreen = lazy(() => import("./layouts/TimezoneScreen"));
const DataPrivacyScreen = lazy(() => import("./layouts/DataPrivacyScreen"));
const CreateAccountScreen = lazy(() => import("./layouts/CreateAccountScreen"));
const Desktop = lazy(() => import("./layouts/DesktopWindow"));

const INACTIVITY_TIMEOUT = 60 * 1000; // 1 minute in milliseconds

// Every launch boots, then waits at the lock screen. The setup wizard is skipped (it asks
// visitors to invent a password) and no password is ever checked.
function initialStage() {
  localStorage.setItem("setup_completed", "true");
  if (!localStorage.getItem("lock_username")) localStorage.setItem("lock_username", "Sivanesh S");
  localStorage.removeItem("lock_password");
  return "boot";
}
const BOOTING = new Set(["boot", "power", "restart"]);

export default function App() {
  const [stage, setStage] = useState(initialStage);
  const [skippedSetup, setSkippedSetup] = useState(false);
  const inactivityTimerRef = useRef(null);
  const isDarkMode = useAppStore((s) => s.isDarkMode);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);
  
  // Reset inactivity timer on any user activity
  const resetInactivityTimer = useCallback(() => {
    // Clear existing timer
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    
    // Only start timer when on desktop (not on power or lock screen)
    if (stage === "desktop") {
      inactivityTimerRef.current = setTimeout(() => {
        setStage("lock");
      }, INACTIVITY_TIMEOUT);
    }
  }, [stage]);
  
  // Set up activity listeners
  useEffect(() => {
    if (stage !== "desktop") {
      // Clear timer when not on desktop
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      return;
    }
    
    // Activity events to track
    const activityEvents = [
      'mousedown',
      'mousemove',
      'keydown',
      'scroll',
      'touchstart',
      'click',
      'wheel'
    ];
    
    // Add listeners for all activity events
    activityEvents.forEach(event => {
      window.addEventListener(event, resetInactivityTimer, { passive: true });
    });
    
    // Start the initial timer
    resetInactivityTimer();
    
    return () => {
      // Clean up listeners
      activityEvents.forEach(event => {
        window.removeEventListener(event, resetInactivityTimer);
      });
      
      // Clear timer on unmount
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, [stage, resetInactivityTimer]);
 
  useEffect(() => {
    const disableRightClick = (e) => e.preventDefault();
    document.addEventListener("contextmenu", disableRightClick);

    return () => {
      document.removeEventListener("contextmenu", disableRightClick);
    };
  }, []);
  useEffect(() => {
    const handleLockShortcut = (e) => {
      if (stage === "desktop" && e.ctrlKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setStage("lock");
      }
    };
    window.addEventListener("keydown", handleLockShortcut);
    return () => {
      window.removeEventListener("keydown", handleLockShortcut);
    };
  }, [stage]);
  useEffect(() => {
    if (!stage) return;
    localStorage.setItem("os_state", stage);
    localStorage.setItem("os_state_time", String(Date.now()));
  }, [stage]);

  const booting = BOOTING.has(stage);

  return (
      <div className="relative w-screen h-screen overflow-hidden bg-black" data-stage={booting ? "boot" : stage}>
        {/* Outside Suspense: the boot screen stays up while the lock screen's code loads under it. */}
        {booting && <PowerScreen key={stage} waitFor={lockChunk} goNext={() => setStage("lock")} />}
        {(booting || stage === "lock") && <StandaloneExit />}
        <Suspense fallback={<div className="w-screen h-screen bg-black" />}>
        {stage === "setup" && <SetupScreen 
          goNext={(lang) => {
            localStorage.setItem('setup_lang', lang || "English (UK)");
            setStage("region");
          }} 
          onSkip={() => {
            setSkippedSetup(true);
            setStage("createaccount");
          }}
        />}
        {stage === "region" && <RegionScreen goNext={(country) => {
          localStorage.setItem('setup_country', country || "United Kingdom");
          setStage("written");
        }} goBack={() => setStage("setup")} />}
        {stage === "written" && <WrittenScreen 
          selectedLanguage={localStorage.getItem('setup_lang') || "English (UK)"} 
          selectedCountry={localStorage.getItem('setup_country') || "United Kingdom"} 
          goNext={() => setStage("timezone")} 
          goBack={() => setStage("region")} 
        />}
        {stage === "timezone" && <TimezoneScreen 
          selectedCountry={localStorage.getItem('setup_country') || "United Kingdom"} 
            goNext={() => setStage("dataprivacy")}
            goBack={() => setStage("written")}
          />}
        {stage === "dataprivacy" && <DataPrivacyScreen
          goNext={() => setStage("createaccount")}
          goBack={() => setStage("timezone")}
        />}
        {stage === "createaccount" && <CreateAccountScreen
          goNext={() => setStage("lock")}
          goBack={() => {
            if (skippedSetup) {
              setSkippedSetup(false);
              setStage("setup");
            } else {
              setStage("dataprivacy");
            }
          }}
        />}
        
        {/* Desktop renders behind lock screen so it's visible during slide-up */}
      {(stage === "lock" || stage === "desktop") && (
        <div className="absolute inset-0">
          {/* Own boundary: while the desktop's code loads, the lock screen must not be hidden
              (that would blur the password box). */}
          <Suspense fallback={null}>
            <Desktop setStage={setStage} isLocked={stage === "lock"} />
          </Suspense>
        </div>
      )}
      
      {/* Lock screen slides up to reveal desktop */}
        {booting || stage === "lock" || stage === "desktop" ? (
          <div 
            className="absolute inset-0 z-50"
            style={{
              visibility: stage === "desktop" ? "hidden" : "visible",
              pointerEvents: stage === "lock" ? "auto" : "none"
            }}
          >
            <LockScreen goNext={() => setStage("desktop")} isLocked={stage !== "desktop"} ready={stage === "lock"} />
          </div>
        ) : null}
        </Suspense>
    </div>
  );
}
