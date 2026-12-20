// Every launchable app, once. The Dock, Launchpad and cross-app links (portfolioNav) all read
// this list, so an icon can never be wired in one place and dead in another.
// Entry: { id, label, icon, make?: () => element, url?: string }
import {
  LazyFinder,
  LazyLaunchpad,
  LazySafari,
  LazyMessages,
  LazyMail,
  LazyMaps,
  LazyMacGallery,
  LazyFaceTime,
  LazyPhoneApp,
  LazyCalendarApp,
  LazyContactsApp,
  LazyNotes,
  LazyBlogs,
  LazyTerminal,
  LazyRemindersApp,
  LazySpotify,
  LazyStudio,
  LazyAppStore,
  LazyPages,
  LazyNumbers,
  LazyKeynote,
  LazySettings,
  LazyTrash,
} from "./lazyApps";
import { profile } from "../data/portfolio";

const MI = "https://s3-new.macosicons.com/macosicons/parse/";

export const ICONS = {
  Finder: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Finder_Icon_macOS_Big_Sur.png",
  Launchpad: `${MI}Launchpad__MacOS_Tahoe__ncy8MiCAOA_lowResPng-ffd58d03cd.png`,
  Safari: `${MI}Safari__MacOS_Tahoe__utug9Rt8g6_lowResPng-e86f84b6e9.png`,
  Messages: `${MI}low_res_Messages_macOS_Golden_Gate_ow94O6GAvP-2934473a5d.png`,
  Mail: `${MI}low_res_Mail_macOS_Golden_Gate_3BIjmD3GZM-ae5977fd03.png`,
  Maps: `${MI}low_res_Maps_macOS_Golden_Gate_jOxvDFgSHw-b6ceac8cd4.png`,
  Photos: `${MI}low_res_Photos_macOS_Golden_Gate_mxVHKSuSHM-06d7e83102.png`,
  FaceTime: `${MI}low_res_Facetime_macOS_Golden_Gate_Qxnt8DtlwP-e0839d42d8.png`,
  Phone: `${MI}low_res_Phone_macOS_Golden_Gate_NWKA493TFf-bffc4d8efc.png`,
  Calendar: `${MI}Calender_25y2FI4DUz_lowResPng-d649f6c721.png`,
  Contacts: `${MI}low_res_Contacts_macOS_Golden_Gate_oKWnz3UDu6-20ba74faaf.png`,
  Notes: `${MI}Notes__MacOS_Tahoe__Tn8SuaHtAM_lowResPng-632fb908b1.png`,
  Blogs: "icons/blogs.svg",
  Terminal: "icons/terminal.svg",
  Reminders: `${MI}low_res_Reminders_macOS_Golden_Gate_EVBkfKEpyn-b296bae148.png`,
  Music: `${MI}low_res_Music_macOS_Golden_Gate_LJox0IObSI-d626e3640a.png`,
  Podcasts: `${MI}low_res_Podcasts_macOS_Golden_Gate_PLHwgdc3Fl-4abdcae811.png`,
  TV: "icons/tv.svg",
  AppStore: `${MI}App_Store__MacOS_Tahoe__ZTpqalXxE3_lowResPng-b755fc1237.png`,
  Pages: `${MI}Pages__Apple_Creative_Studio__hHeqYyTXZ3_lowResPng-7a5fbcd210.png`,
  Numbers: `${MI}Numbers__Apple_Creative_Studio__pfooNXbNnX_lowResPng-665922f586.png`,
  Keynote: `${MI}Keynote__Apple_Creative_Studio__SlTcHVkQP5_lowResPng-aac0878b95.png`,
  Settings: `${MI}low_res_Settings_macOS_Golden_Gate_iR77bVvZBc-502ef0dc70.png`,
  Github: `${MI}GitHub_mm0mJOQEAS_lowResPng-6e5b90d2c7.png`,
  linkedin: `${MI}LinkedIn_ZcwY6Altec_lowResPng-59b3305d8f.png`,
  TrashEmpty: `${MI}Bin_Empty_Tahoe_x2cZW1cg7Y_lowResPng-cc516d2e3c.png`,
  TrashFull: "https://s3.macosicons.com/macosicons/icons/yrypldfXBR/lowResPngFile_c3be764d323d03b2ce9921be92216fca_yrypldfXBR.png",
};

const app = (id, label, make) => ({ id, label, icon: ICONS[id], make });

/** The main quick-launch group, in Dock order. */
export const MAIN_APPS = [
  app("Finder", "Finder", () => <LazyFinder />),
  app("Launchpad", "Launchpad", () => <LazyLaunchpad />),
  app("Safari", "Safari", () => <LazySafari />),
  app("Messages", "Messages", () => <LazyMessages />),
  app("Mail", "Mail", () => <LazyMail />),
  app("Maps", "Maps", () => <LazyMaps />),
  app("Photos", "Photos", () => <LazyMacGallery />),
  app("FaceTime", "FaceTime", () => <LazyFaceTime />),
  app("Phone", "Phone", () => <LazyPhoneApp />),
  app("Calendar", "Calendar", () => <LazyCalendarApp />),
  app("Contacts", "Contacts", () => <LazyContactsApp />),
  app("Notes", "Notes", () => <LazyNotes />),
  app("Blogs", "Blogs", () => <LazyBlogs />),
  app("Terminal", "Terminal", () => <LazyTerminal />),
  app("Reminders", "Reminders", () => <LazyRemindersApp />),
  app("Music", "Music", () => <LazySpotify />),
  app("Podcasts", "Podcasts", () => <LazyStudio title="Podcasts" />),
  app("TV", "TV", () => <LazyStudio title="TV" />),
  app("AppStore", "App Store", () => <LazyAppStore />),
  app("Pages", "Pages", () => <LazyPages />),
  app("Numbers", "Numbers", () => <LazyNumbers />),
  app("Keynote", "Keynote", () => <LazyKeynote />),
  app("Settings", "Settings", () => <LazySettings />),
];

/** Right-hand group: links out. */
export const LINK_APPS = [
  { id: "Github", label: "GitHub", icon: ICONS.Github, url: profile.github },
  { id: "linkedin", label: "LinkedIn", icon: ICONS.linkedin, url: profile.linkedin },
];

export const trashApp = (full) => ({ id: "Trash", label: "Trash", icon: full ? ICONS.TrashFull : ICONS.TrashEmpty, make: () => <LazyTrash /> });

export const ALL_APPS = [...MAIN_APPS, ...LINK_APPS, trashApp(false)];

export const findApp = (id) => ALL_APPS.find((a) => a.id.toLowerCase() === String(id).toLowerCase());
