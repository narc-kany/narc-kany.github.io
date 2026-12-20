// The charms from Dhristi-Bommai's CHARM_CATALOG, with duplicates dropped ("Traditional Amulet"
// is the lemon image and "Modern Lucky Charm" is the gem image in the source).
//
// To add a charm: put its image in public/dhristi/ and add { id, label, src } here. Optional:
//   w, h           drawn size at scale 1; left out, the image fits a 100px box, never enlarged
//   anchorOffsetY  how far below the image's top edge the thread is tied, at scale 1
// `src` is relative to the page, so it works under any path; its case must match the file.
//
// Nimbu Mirchi is pre-composed from the chili, lemon and coal pieces exactly as
// build_nimbu_mirchi() does, then scaled down. Sizes are set by eye so that no charm
// looks bigger than Drishti Bommai: solid shapes need to be smaller than open ones.
import { create } from "zustand";

export const CHARMS = [
  { id: "drishti-bommai", label: "Drishti Bommai", src: "dhristi/drishti-bommai.webp", w: 98.5, h: 130 },
  { id: "nimbu-mirchi", label: "Nimbu Mirchi", src: "dhristi/nimbu-mirchi.webp", w: 87, h: 190 },
  { id: "nazar", label: "Nazar Amulet", src: "dhristi/nazar.webp", w: 87, h: 90 },
  { id: "daruma", label: "Daruma Doll", src: "dhristi/daruma.webp", w: 89, h: 90 },
  { id: "ghanta", label: "Ghanta (Temple Bell)", src: "dhristi/ghanta.webp", w: 75, h: 100 },
  { id: "maneki-neko", label: "Maneki Neko", src: "dhristi/maneki-neko.webp", w: 75, h: 100, anchorOffsetY: 6 },
  { id: "chinese-knot", label: "Chinese Lucky Knot", src: "dhristi/chinese-knot.webp", w: 50, h: 110 },
  { id: "hamsa", label: "Hamsa Hand", src: "dhristi/hamsa.webp", w: 75, h: 100 },
  { id: "horseshoe", label: "Lucky Horseshoe", src: "dhristi/horseshoe.webp", w: 79, h: 95 },
  { id: "gem", label: "Auspicious Gemstone", src: "dhristi/gem.webp", w: 66, h: 55 },
];

const VISIBLE_KEY = "os_dhristi_visible";
const CHARM_KEY = "os_dhristi_charm";

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage may be blocked; the choice just isn't remembered */
  }
}

const BOX = 100;
/* The entry with its drawn size filled in from the loaded image. */
function sized(charm, image) {
  if (charm.w && charm.h) return charm;
  const { naturalWidth: nw, naturalHeight: nh } = image ?? {};
  if (!nw || !nh) return { ...charm, w: BOX, h: BOX };
  const k = Math.min(1, BOX / nw, BOX / nh);
  return { ...charm, w: nw * k, h: nh * k };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image failed to load"));
    image.src = src;
  });
}

function savedCharm(charms) {
  const saved = read(CHARM_KEY);
  const found = charms.find((c) => c.id === saved);
  if (saved !== null && !found) write(CHARM_KEY, charms[0].id);
  return found ?? charms[0];
}

export function createCharmStore({ charms = CHARMS, load = loadImage } = {}) {
  let request = 0; // the newest choice; slower, older loads are ignored
  const first = savedCharm(charms);
  const store = create((set, get) => ({
    visible: read(VISIBLE_KEY) !== "false",
    charm: sized(first), // what is hanging now, with its drawn size
    pickerOpen: false,
    setPickerOpen: (pickerOpen) => set({ pickerOpen }),
    setVisible: (visible) => {
      write(VISIBLE_KEY, String(visible));
      set({ visible });
    },
    /* Loads first, then swaps image and size together. Choosing a charm also shows it. */
    setActiveCharm: async (id) => {
      const next = charms.find((c) => c.id === id);
      if (!next) {
        console.warn(`[charm] unknown charm "${id}"`);
        return false;
      }
      const mine = ++request;
      let image;
      try {
        image = await load(next.src);
      } catch (error) {
        const url = typeof document === "undefined" ? next.src : new URL(next.src, document.baseURI).href;
        console.warn(`[charm] could not load "${id}" from ${url}; keeping "${get().charm.id}"`, error);
        return false;
      }
      if (mine !== request) return false;
      write(CHARM_KEY, id);
      set({ charm: sized(next, image) });
      if (!get().visible) get().setVisible(true);
      return true;
    },
  }));
  // Without a set size, the charm hanging at startup is only known once its image has loaded.
  // A failure is reported by the charm's own <img>.
  if (!first.w || !first.h) {
    load(first.src).then((image) => request === 0 && store.setState({ charm: sized(first, image) }), () => {});
  }
  return store;
}

export const useCharmStore = createCharmStore();
