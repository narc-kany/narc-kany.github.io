import { lazy } from "react";

export const LazySafari = lazy(() =>
  import("./Safari").then((mod) => ({ default: mod.Safari }))
);
export const LazySpotify = lazy(() => import("./Spotify"));
export const LazySettings = lazy(() => import("./Settings"));
export const LazyMacGallery = lazy(() => import("./Gallary"));
export const LazyContactsApp = lazy(() => import("./Contacts"));
export const LazyNotes = lazy(() => import("./Notes"));
export const LazyBlogs = lazy(() => import("./BlogReader"));
export const LazyTerminal = lazy(() => import("./Terminal"));
export const LazyFinder = lazy(() => import("./Finder"));
export const LazyTrash = lazy(() => import("./Trash"));
export const LazyLaunchpad = lazy(() => import("./Launchpad"));
export const LazyMessages = lazy(() => import("./Messages"));
export const LazyMail = lazy(() => import("./Mail"));
export const LazyMaps = lazy(() => import("./Maps"));
export const LazyFaceTime = lazy(() => import("./FaceTime"));
export const LazyPhoneApp = lazy(() => import("./Phone"));
export const LazyCalendarApp = lazy(() => import("./Calendar"));
export const LazyRemindersApp = lazy(() => import("./Reminders"));
export const LazyTextEdit = lazy(() => import("./TextEdit"));
export const LazyPDFViewer = lazy(() => import("./PDFViewer"));
const showcase = (name) => lazy(() => import("./Showcase").then((mod) => ({ default: mod[name] })));
export const LazyPages = showcase("Pages");
export const LazyNumbers = showcase("Numbers");
export const LazyKeynote = showcase("Keynote");
export const LazyStudio = showcase("Studio");
export const LazyAppStore = showcase("AppStore");
