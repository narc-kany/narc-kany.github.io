// The charms from Dhristi-Bommai's CHARM_CATALOG, with duplicates dropped ("Traditional Amulet"
// is the lemon image and "Modern Lucky Charm" is the gem image in the source). Sizes are the
// drawn size at scale 1, matching main.py: images fit a 130px box and are never enlarged.
// Nimbu Mirchi is pre-composed from the chili, lemon and coal pieces exactly as
// build_nimbu_mirchi() does, then drawn at 0.7 of its size so it fits a laptop screen.
import { create } from "zustand";

export const CHARMS = [
  { id: "drishti-bommai", name: "Drishti Bommai", src: "dhristi/drishti-bommai.webp", w: 98.5, h: 130 },
  { id: "nimbu-mirchi", name: "Nimbu Mirchi", src: "dhristi/nimbu-mirchi.webp", w: 154, h: 336 },
  { id: "nazar", name: "Nazar Amulet", src: "dhristi/nazar.webp", w: 126, h: 130 },
  { id: "daruma", name: "Daruma Doll", src: "dhristi/daruma.webp", w: 128.5, h: 130 },
  { id: "ghanta", name: "Ghanta (Temple Bell)", src: "dhristi/ghanta.webp", w: 97.5, h: 130 },
  { id: "maneki-neko", name: "Maneki Neko", src: "dhristi/maneki-neko.webp", w: 97.5, h: 130 },
  { id: "chinese-knot", name: "Chinese Lucky Knot", src: "dhristi/chinese-knot.webp", w: 59, h: 130 },
  { id: "hamsa", name: "Hamsa Hand", src: "dhristi/hamsa.webp", w: 97.5, h: 130 },
  { id: "horseshoe", name: "Lucky Horseshoe", src: "dhristi/horseshoe.webp", w: 108, h: 130 },
  { id: "gem", name: "Auspicious Gemstone", src: "dhristi/gem.webp", w: 72, h: 60 },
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

export const useCharmStore = create((set, get) => ({
  visible: read(VISIBLE_KEY) !== "false",
  charmId: CHARMS.some((c) => c.id === read(CHARM_KEY)) ? read(CHARM_KEY) : CHARMS[0].id,
  toggle: () => {
    const visible = !get().visible;
    write(VISIBLE_KEY, String(visible));
    set({ visible });
  },
  next: (delta = 1) => {
    const i = CHARMS.findIndex((c) => c.id === get().charmId);
    const charmId = CHARMS[(i + delta + CHARMS.length) % CHARMS.length].id;
    write(CHARM_KEY, charmId);
    set({ charmId });
  },
}));
