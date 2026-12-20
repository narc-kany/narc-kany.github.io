// src/components/TopBar.jsx
import React, { useEffect, useState } from "react";
import { exitToPortfolio } from "../exit";
import Mark from "./Mark";
import AboutModal from "./AboutModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Calendar } from "./ui/calendar";
import { useAppStore } from "../store/Appstore";
import { useCharmStore } from "./dhristi/charms";
import { 
  FiSearch, 
  FiMic, 
  FiMonitor, 
  FiSettings, 
  FiShoppingBag, 
  FiClock, 
  FiXCircle, 
  FiMoon, 
  FiRefreshCw, 
  FiPower, 
  FiLock, 
  FiUser, 
  FiChevronRight,
  FiFolderPlus,
  FiPlusSquare,
  FiPlus,
  FiFileText,
  FiInfo,
  FiEdit3,
  FiCopy,
  FiCornerUpLeft,
  FiCornerUpRight,
  FiScissors,
  FiClipboard,
  FiMaximize,
  FiGrid,
  FiList,
  FiColumns,
  FiImage,
  FiMinusSquare,
  FiMaximize2,
  FiArrowLeft,
  FiArrowRight,
  FiHome,
  FiFile,
  FiDownload,
  FiMinus,
  FiLayers,
  FiHelpCircle,
  FiAward
} from "react-icons/fi";
import ControlCenter from "./ControlCenter";


// macOS Style WiFi Icon
const MacWifiIcon = () => (
  <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
    <path d="M8 9.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>
    <path d="M8 6.5c1.66 0 3.14.69 4.22 1.78a.75.75 0 1 1-1.06 1.06A4.5 4.5 0 0 0 8 8a4.5 4.5 0 0 0-3.16 1.34.75.75 0 1 1-1.06-1.06A5.98 5.98 0 0 1 8 6.5z"/>
    <path d="M8 3c2.76 0 5.26 1.12 7.07 2.93a.75.75 0 1 1-1.06 1.06A8.48 8.48 0 0 0 8 4.5a8.48 8.48 0 0 0-6.01 2.49.75.75 0 1 1-1.06-1.06A9.98 9.98 0 0 1 8 3z"/>
  </svg>
);

// macOS Style Battery Icon
const MacBatteryIcon = () => (
  <svg width="22" height="12" viewBox="0 0 22 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="0.5" y="1" width="16.5" height="10" rx="3" fill="currentColor" />
    <rect x="17.5" y="4" width="2" height="4" rx="1" fill="currentColor" />
  </svg>
);

// macOS Style Control Center Icon
const ControlCenterIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
    {/* Top Toggle (Off) */}
    <path fillRule="evenodd" clipRule="evenodd" d="M3.25 2C1.73122 2 0.5 3.23122 0.5 4.75C0.5 6.26878 1.73122 7.5 3.25 7.5H11.75C13.2688 7.5 14.5 6.26878 14.5 4.75C14.5 3.23122 13.2688 2 11.75 2H3.25ZM11.75 3.5H3.25C2.55964 3.5 2 4.05964 2 4.75C2 5.44036 2.55964 6 3.25 6H11.75C12.4404 6 13 5.44036 13 4.75C13 4.05964 12.4404 3.5 11.75 3.5Z" />
    <path d="M4.25 3.5C3.55964 3.5 3 4.05964 3 4.75C3 5.44036 3.55964 6 4.25 6H5.25C5.94036 6 6.5 5.44036 6.5 4.75C6.5 4.05964 5.94036 3.5 5.25 3.5H4.25Z" />
    
    {/* Bottom Toggle (On) */}
    <path fillRule="evenodd" clipRule="evenodd" d="M3.25 8.5C1.73122 8.5 0.5 9.73122 0.5 11.25C0.5 12.7688 1.73122 14 3.25 14H11.75C13.2688 14 14.5 12.7688 14.5 11.25C14.5 9.73122 13.2688 8.5 11.75 8.5H3.25ZM12.75 11.25C12.75 11.9404 12.1904 12.5 11.5 12.5C10.8096 12.5 10.25 11.9404 10.25 11.25C10.25 10.5596 10.8096 10 11.5 10C12.1904 10 12.75 10.5596 12.75 11.25Z" />
  </svg>
);

// Monochrome charm: a thread with a bead, and a horned mask with cut-out eyes and mouth.
const CharmIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0v2.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="8" cy="3.3" r="1.25" />
    <path
      fillRule="evenodd"
      d="M3.6 4.9 5.3 7.1A4.3 4.3 0 0 0 4.4 9.8C4.4 12.8 6.1 15.4 8 15.4s3.6-2.6 3.6-5.6a4.3 4.3 0 0 0-.9-2.7L12.4 4.9 10.2 6.1A4 4 0 0 0 8 5.5a4 4 0 0 0-2.2.6ZM7.3 9.4a.95.95 0 1 1-1.9 0a.95.95 0 1 1 1.9 0Zm3.3 0a.95.95 0 1 1-1.9 0a.95.95 0 1 1 1.9 0ZM6.4 12h3.2l-.5 1.1H6.9Z"
    />
  </svg>
);

export default function TopBar({ appTitle = "Finder", setStage }) {
  const isDarkMode = useAppStore((state) => state.isDarkMode);
  const charmVisible = useCharmStore((s) => s.visible);
  const charmPickerOpen = useCharmStore((s) => s.pickerOpen);
  const setCharmPickerOpen = useCharmStore((s) => s.setPickerOpen);
  const [ccOpen, setCcOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [username, setUsername] = useState(() => localStorage.getItem("lock_username") || "Sivanesh S");

  function handleAction(action) {
    if (action === "lock") setStage("lock");
    if (action === "logout") setStage("lock");
    if (action === "sleep") setStage("lock");
    if (action === "restart") setStage("restart");
    if (action === "shutdown") {
      // Try to close the tab/window
      window.close();
      // Fallback: if window.close() doesn't work (browser security), go to power screen
      setStage("power");
    }
  }

  const [time, setTime] = useState(getTime());

  useEffect(() => {
    const id = setInterval(() => setTime(getTime()), 1000);
    return () => clearInterval(id);
  }, []);

  function getTime() {
    const now = new Date();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    try {
      const weekday = now.toLocaleString("en-US", { weekday: "short", timeZone: tz });
      const month = now.toLocaleString("en-US", { month: "short", timeZone: tz });
      const day = now.toLocaleString("en-US", { day: "numeric", timeZone: tz });
      const t = now.toLocaleString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: tz
      });
      return `${weekday}, ${month} ${day}  ${t}`;
    } catch (e) {
      // Fallback if invalid timezone
      const weekday = now.toLocaleString("en-US", { weekday: "short" });
      const month = now.toLocaleString("en-US", { month: "short" });
      const day = now.getDate();
      const t = now.toLocaleString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      return `${weekday}, ${month} ${day}  ${t}`;
    }
  }

  const hoverStyle =
    "bg-transparent hover:bg-white/10 hover:backdrop-blur-xl rounded px-1.5 py-0.5 transition-all duration-150";

  return (
<div
  data-menubar=""
  className="w-full h-7 flex items-center justify-between px-2 select-none fixed top-0 left-0 z-[999998] text-white"
  style={{
    background: "linear-gradient(to bottom, rgba(0,0,0,0.08), rgba(0,0,0,0))"
  }}
>
      {/* LEFT */}
      <div className="flex items-center gap-0 text-[14px] font-semibold text-white">
        {/* Apple Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger
            id="system-menu"
            aria-label="System menu"
            className={`cursor-pointer flex items-center justify-center w-8 h-7 ${hoverStyle}`}
          >
            <Mark size={16} />
          </DropdownMenuTrigger>

          <DropdownMenuContent 
            align="start"
            alignOffset={6}
            className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
            ${isDarkMode 
              ? "bg-[#121212]/75 text-white border-white/10" 
              : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
            }`}>
            <DropdownMenuItem id="exit-to-portfolio" className={`flex items-center gap-2.5 px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-pointer ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} onClick={exitToPortfolio}>
              <FiXCircle className="w-4 h-4 opacity-75" />
              <span className="flex-1">Exit to Portfolio</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

            <DropdownMenuItem className={`flex items-center gap-2.5 px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-pointer ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} id="about-portfolio" onClick={() => setAboutOpen(true)}>
              <FiMonitor className="w-4 h-4 opacity-75" />
              <span className="flex-1">About (not affiliated with Apple)</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

            <DropdownMenuItem className={`flex items-center gap-2.5 px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
              <FiSettings className="w-4 h-4 opacity-75" />
              <span className="flex-1">System Settings...</span>
            </DropdownMenuItem>

            <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
              <div className="flex items-center gap-2.5">
                <FiShoppingBag className="w-4 h-4 opacity-75" />
                <span>App Store...</span>
              </div>
              <span className={`text-[11px] px-2 py-0.5 rounded-full ${isDarkMode ? 'bg-white/10 text-white/70' : 'bg-black/5 text-black/60'}`}>4 updates</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

            <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
              <div className="flex items-center gap-2.5">
                <FiClock className="w-4 h-4 opacity-75" />
                <span>Recent Items</span>
              </div>
              <FiChevronRight className="w-3.5 h-3.5 opacity-60" />
            </DropdownMenuItem>

            <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

            <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
              <div className="flex items-center gap-2.5">
                <FiXCircle className="w-4 h-4 opacity-75" />
                <span>Force Quit</span>
              </div>
              <span className="text-xs opacity-50 font-normal">⌥⇧⌘⎋</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

            <DropdownMenuItem className={`flex items-center gap-2.5 px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} onClick={() => handleAction("sleep")}>
              <FiMoon className="w-4 h-4 opacity-75" />
              <span className="flex-1">Sleep</span>
            </DropdownMenuItem>

            <DropdownMenuItem className={`flex items-center gap-2.5 px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} onClick={() => handleAction("restart")}>
              <FiRefreshCw className="w-4 h-4 opacity-75" />
              <span className="flex-1">Restart...</span>
            </DropdownMenuItem>

            <DropdownMenuItem className={`flex items-center gap-2.5 px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} onClick={() => handleAction("shutdown")}>
              <FiPower className="w-4 h-4 opacity-75" />
              <span className="flex-1">Shut Down...</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

            <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} id="lock-screen-item" onClick={() => handleAction("lock")}>
              <div className="flex items-center gap-2.5">
                <FiLock className="w-4 h-4 opacity-75" />
                <span>Lock Screen</span>
              </div>
              <span className="text-xs opacity-50 font-normal">⌃⌘Q</span>
            </DropdownMenuItem>

            <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`} onClick={() => handleAction("logout")}>
              <div className="flex items-center gap-2.5">
                <FiUser className="w-4 h-4 opacity-75" />
                <span>Log Out {username}...</span>
              </div>
              <span className="text-xs opacity-50 font-normal">⇧⌘Q</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* App Name - Bold like Finder */}
        <span className={`font-semibold text-[14px] cursor-default ${hoverStyle}`}>
          {appTitle || "Finder"}
        </span>

        {/* Menu Items */}
        <div className="hidden sm:flex items-center gap-2.5 text-[14px] font-semibold text-white/90">
          {/* FILE */}
          <DropdownMenu>
            <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle}`}>
              File
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              alignOffset={6}
              className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
              ${isDarkMode 
                ? "bg-[#121212]/75 text-white border-white/10" 
                : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
              }`}>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiFolderPlus className="w-4 h-4 opacity-75" />
                  <span>New Folder</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⇧⌘N</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiPlusSquare className="w-4 h-4 opacity-75" />
                  <span>New Finder Window</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘N</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiPlus className="w-4 h-4 opacity-75" />
                  <span>New Tab</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘T</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiFileText className="w-4 h-4 opacity-75" />
                  <span>Open</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘O</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiInfo className="w-4 h-4 opacity-75" />
                  <span>Get Info</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘I</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiEdit3 className="w-4 h-4 opacity-75" />
                  <span>Rename</span>
                </div>
                <span className="text-xs opacity-50 font-normal">Enter</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiCopy className="w-4 h-4 opacity-75" />
                  <span>Duplicate</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘D</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* EDIT */}
          <DropdownMenu>
            <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle}`}>
              Edit
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              alignOffset={6}
              className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
              ${isDarkMode 
                ? "bg-[#121212]/75 text-white border-white/10" 
                : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
              }`}>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiCornerUpLeft className="w-4 h-4 opacity-75" />
                  <span>Undo</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘Z</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiCornerUpRight className="w-4 h-4 opacity-75" />
                  <span>Redo</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⇧⌘Z</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiScissors className="w-4 h-4 opacity-75" />
                  <span>Cut</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘X</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiCopy className="w-4 h-4 opacity-75" />
                  <span>Copy</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘C</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiClipboard className="w-4 h-4 opacity-75" />
                  <span>Paste</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘V</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMaximize className="w-4 h-4 opacity-75" />
                  <span>Select All</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘A</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiSearch className="w-4 h-4 opacity-75" />
                  <span>Find</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘F</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* VIEW */}
          <DropdownMenu>
            <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle}`}>
              View
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              alignOffset={6}
              className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
              ${isDarkMode 
                ? "bg-[#121212]/75 text-white border-white/10" 
                : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
              }`}>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiGrid className="w-4 h-4 opacity-75" />
                  <span>as Icons</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘1</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiList className="w-4 h-4 opacity-75" />
                  <span>as List</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘2</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiColumns className="w-4 h-4 opacity-75" />
                  <span>as Columns</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘3</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiImage className="w-4 h-4 opacity-75" />
                  <span>as Gallery</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘4</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiColumns className="w-4 h-4 opacity-75" />
                  <span>Show Sidebar</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌥⌘S</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMinusSquare className="w-4 h-4 opacity-75" />
                  <span>Hide Toolbar</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌥⌘T</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMaximize2 className="w-4 h-4 opacity-75" />
                  <span>Enter Full Screen</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌃⌘F</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* GO */}
          <DropdownMenu>
            <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle}`}>
              Go
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              alignOffset={6}
              className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
              ${isDarkMode 
                ? "bg-[#121212]/75 text-white border-white/10" 
                : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
              }`}>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiArrowLeft className="w-4 h-4 opacity-75" />
                  <span>Back</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘[</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiArrowRight className="w-4 h-4 opacity-75" />
                  <span>Forward</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘]</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMonitor className="w-4 h-4 opacity-75" />
                  <span>Desktop</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⇧⌘D</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiHome className="w-4 h-4 opacity-75" />
                  <span>Home</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⇧⌘H</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiFile className="w-4 h-4 opacity-75" />
                  <span>Documents</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⇧⌘O</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiDownload className="w-4 h-4 opacity-75" />
                  <span>Downloads</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌥⌘L</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* WINDOW */}
          <DropdownMenu>
            <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle}`}>
              Window
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              alignOffset={6}
              className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
              ${isDarkMode 
                ? "bg-[#121212]/75 text-white border-white/10" 
                : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
              }`}>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMinus className="w-4 h-4 opacity-75" />
                  <span>Minimize</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘M</span>
              </DropdownMenuItem>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMaximize2 className="w-4 h-4 opacity-75" />
                  <span>Zoom</span>
                </div>
                <span className="text-xs opacity-50 font-normal">—</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiMaximize2 className="w-4 h-4 opacity-75" />
                  <span>Enter Full Screen</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌃⌘F</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiLayers className="w-4 h-4 opacity-75" />
                  <span>Bring All to Front</span>
                </div>
                <span className="text-xs opacity-50 font-normal">—</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* HELP */}
          <DropdownMenu>
            <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle}`}>
              Help
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="start"
              alignOffset={6}
              className={`shadow-2xl backdrop-blur-2xl rounded-xl min-w-[240px] mt-1.5 p-1 select-none border transition-all duration-300
              ${isDarkMode 
                ? "bg-[#121212]/75 text-white border-white/10" 
                : "bg-[#f5f5f7]/72 text-gray-900 border-black/[0.08] border-white/60"
              }`}>
              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiHelpCircle className="w-4 h-4 opacity-75" />
                  <span>macOS Help</span>
                </div>
                <span className="text-xs opacity-50 font-normal">⌘?</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className={`my-1 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/5'}`} />

              <DropdownMenuItem className={`flex items-center justify-between px-3 py-1.5 text-[13.5px] rounded-lg transition-colors focus:bg-[#007aff] focus:text-white cursor-default ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                <div className="flex items-center gap-2.5">
                  <FiAward className="w-4 h-4 opacity-75" />
                  <span>See What's New</span>
                </div>
                <span className="text-xs opacity-50 font-normal">—</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* CENTER — empty like macOS */}
      <div className="flex-1"></div>

      {/* RIGHT */}
      <div className="flex items-center gap-1 text-[13px] font-medium text-white pr-2">
        {/* The hanging charm's thread drops from under this icon. */}
        <button
          id="dhristi-toggle"
          type="button"
          aria-label="Choose a hanging charm"
          aria-haspopup="dialog"
          aria-expanded={charmPickerOpen}
          title="Choose a hanging charm"
          onClick={() => setCharmPickerOpen(!charmPickerOpen)}
          className={`cursor-pointer w-6 h-6 flex items-center justify-center rounded-md transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 ${charmVisible ? "" : "opacity-55"}`}
        >
          <CharmIcon />
        </button>

        {/* Decorative status icons: dropped on phones so the clock keeps to one line. */}
        <div className="hidden sm:block cursor-pointer hover:bg-white/10 rounded-full p-1 transition-colors">
          <MacBatteryIcon />
        </div>

        <div className="hidden sm:block cursor-pointer hover:bg-white/10 rounded-full p-1 transition-colors">
          <MacWifiIcon />
        </div>

        {/* Control Center */}
        <DropdownMenu onOpenChange={(open) => setCcOpen(open)}>
          <DropdownMenuTrigger className={`bg-transparent cursor-pointer px-2 py-0.5 rounded-[6px] transition-colors flex items-center justify-center outline-none ${ccOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}>
            <ControlCenterIcon />
          </DropdownMenuTrigger>

          <DropdownMenuContent 
            align="end" 
            alignOffset={-140}
            sideOffset={8}
            className="!bg-transparent !border-none !shadow-none !p-0 !overflow-visible scale-100 min-w-0"
          >
            <ControlCenter />
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Siri icon - white swirl (refined) */}
        <div 
          onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new Event('os_edit_widgets')); }}
          className="w-5 h-5 cursor-pointer hover:bg-white/10 rounded-full flex items-center justify-center transition-colors p-0.5"
          title="Widgets Panel"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" fill="none" />
            <path d="M 4.5 12 C 8 6, 11 6, 12 12 C 13 18, 16 18, 19.5 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </svg>
        </div>

        {/* TIME */}
        <DropdownMenu>
          <DropdownMenuTrigger className={`cursor-pointer ${hoverStyle} font-medium`}>
            <span className="text-[14px] font-semibold whitespace-nowrap">{time}</span>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="bg-black/40 backdrop-blur-2xl border-white/10 text-white shadow-2xl rounded-lg px-2 py-2 mt-1">
            <DropdownMenuLabel className="font-semibold text-white">Calendar</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/20" />
            <DropdownMenuItem className="focus:bg-white/10">
              <Calendar mode="single" selected={new Date()} className="bg-black/30 backdrop-blur-md border border-white/10 rounded-xl p-4 text-white" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  );
}
