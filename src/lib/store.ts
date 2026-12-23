import fs from "node:fs";
import path from "node:path";
import type { StoreDatabase, Product, StoreSettings } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function nowIso() {
  return new Date().toISOString();
}

export const DEFAULT_SETTINGS: StoreSettings = {
  brandName: "Sakshii Fashion Studio",
  tagline: "Fashion • Creativity • Handmade",
  contactPhone: "+91 8830305810",
  whatsappNumber: "+91 8830305810",
  instagramUsername: "Sakshi_fashion2",
  instagramUrl: "https://www.instagram.com/Sakshi_fashion2/",
  announcementText:
    "Festive & Custom Order Bookings Open • Pan-India Shipping • Direct WhatsApp Support",
  specialOfferTitle: "Festive Boutique Privilege",
  specialOfferSubtitle:
    "Enjoy bespoke tailoring guidance and complimentary gift wrapping on handcrafted decor & custom outfits.",
  specialOfferCode: "SAKSHII10",
  businessHours: "Mon – Sun · 10:00 AM – 8:30 PM",
  location: "India · Shipping Nationwide",
};

function buildInitialProducts(): Product[] {
  const ts = nowIso();
  return [
    {
      id: "prod-pastel-lehenga",
      name: "Pastel Blush Floral Net Lehenga",
      slug: "pastel-blush-floral-net-lehenga",
      description:
        "Dreamy pastel blush pink lehenga crafted with delicate floral thread embroidery, full-sleeve sheer beaded blouse, pearl-scalloped dupatta, and handcrafted fabric latkans. Custom sizing available on request.",
      price: 5499,
      discountPrice: 4499,
      section: "fashion",
      category: "Lehengas",
      sizes: ["XS", "S", "M", "L", "XL", "Custom"],
      colors: ["Blush Pink", "Ivory", "Peach"],
      stock: 4,
      images: ["/images/pastel-pink-lehenga.jpg"],
      published: true,
      featured: true,
      newArrival: true,
      bestSeller: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-wine-jacket-set",
      name: "Royal Wine Georgette Shrug Set",
      slug: "royal-wine-georgette-shrug-set",
      description:
        "Flowy magenta-wine Indo-western three-piece ensemble featuring a sheer long jacket finished with antique silver lace edging, matching flared bottom, and delicate tassel tie.",
      price: 3499,
      discountPrice: 2899,
      section: "fashion",
      category: "Designer Dresses",
      sizes: ["S", "M", "L", "XL", "Custom"],
      colors: ["Wine Magenta", "Deep Plum"],
      stock: 6,
      images: ["/images/wine-jacket-set.jpg"],
      published: true,
      featured: true,
      newArrival: true,
      bestSeller: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-blush-kurti",
      name: "Soft Rose Mirror-Work Pleated Kurti",
      slug: "soft-rose-mirror-work-pleated-kurti",
      description:
        "Graceful everyday-to-festive rose pink kurti with intricate silver mirror embroidery on the yoke, soft box pleats for flattering drape, and comfortable three-quarter sleeves.",
      price: 1699,
      discountPrice: 1299,
      section: "fashion",
      category: "Kurtis",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Rose Pink", "Powder Pink"],
      stock: 9,
      images: ["/images/blush-mirror-kurti.jpg"],
      published: true,
      featured: true,
      newArrival: true,
      bestSeller: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-rani-kurti",
      name: "Rani Pink Embroidered Festive Kurti",
      slug: "rani-pink-embroidered-festive-kurti",
      description:
        "Vibrant rani pink straight-cut kurti highlighted with gold and zari neck embroidery, delicate scattered butis, and a richly detailed hem border. Pairs effortlessly with black or gold palazzos.",
      price: 1899,
      discountPrice: 1499,
      section: "fashion",
      category: "Ethnic Wear",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Rani Pink"],
      stock: 7,
      images: ["/images/rani-pink-kurti.jpg"],
      published: true,
      featured: false,
      newArrival: false,
      bestSeller: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-crochet-garland",
      name: "Handcrafted Crochet Rose & Pearl Mala",
      slug: "handcrafted-crochet-rose-pearl-mala",
      description:
        "Heirloom-quality reusable garland lovingly crocheted with plush white jasmine-style strands, deep crimson roses, emerald leaves, and shimmering pearl drop tassels. Ideal for pooja, weddings, and gifting.",
      price: 1299,
      discountPrice: 999,
      section: "handmade",
      category: "Flowers and Garlands",
      sizes: ["Standard (30 in)", "Long (36 in)", "Custom"],
      colors: ["Crimson & Ivory", "Marigold & Ivory"],
      stock: 8,
      images: ["/images/crochet-rose-garland.jpg"],
      published: true,
      featured: true,
      newArrival: true,
      bestSeller: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-lotus-runner",
      name: "Velvet Lotus Festive Diya Mats (Set of 4)",
      slug: "velvet-lotus-festive-diya-mats",
      description:
        "Hand-tufted magenta and deep plum lotus petal mats designed to illuminate doorways, staircases, and mandir corners with brass diyas during Diwali, Navratri, and housewarmings.",
      price: 1199,
      discountPrice: 899,
      section: "handmade",
      category: "Rangoli and Festive Items",
      sizes: ["Set of 4", "Set of 6"],
      colors: ["Magenta & Plum"],
      stock: 10,
      images: ["/images/lotus-diya-runner.jpg"],
      published: true,
      featured: true,
      newArrival: true,
      bestSeller: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-macrame-vase",
      name: "Macramé Beaded Vase & Kalash Cover",
      slug: "macrame-beaded-vase-kalash-cover",
      description:
        "Intricately hand-knotted magenta macramé sleeve accented with sparkling faceted crystal beads. Turns any vase, lamp, or festive kalash into a captivating statement centerpiece.",
      price: 899,
      discountPrice: 699,
      section: "handmade",
      category: "Home Decor",
      sizes: ["Standard"],
      colors: ["Berry Pink", "Cream & Gold"],
      stock: 6,
      images: ["/images/macrame-beaded-vase.jpg"],
      published: true,
      featured: true,
      newArrival: true,
      bestSeller: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-white-lotus-rangoli",
      name: "Reusable White Lotus Woolen Rangoli",
      slug: "reusable-white-lotus-woolen-rangoli",
      description:
        "Handcrafted circular woolen rangoli mat featuring a crisp white blooming lotus ringed by maroon, emerald, marigold, and saffron accents. Washable, mess-free, and reusable for every celebration.",
      price: 999,
      discountPrice: 749,
      section: "handmade",
      category: "Rangoli and Festive Items",
      sizes: ["18 in Diameter", "24 in Diameter"],
      colors: ["White, Maroon & Green"],
      stock: 5,
      images: ["/images/white-lotus-rangoli.jpg"],
      published: true,
      featured: false,
      newArrival: false,
      bestSeller: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-floral-rangoli",
      name: "Multicolor Petal Woolen Rangoli Mat",
      slug: "multicolor-petal-woolen-rangoli-mat",
      description:
        "Vibrant scalloped floral rangoli handcrafted with lush plush yarn in pink, lime green, royal blue, crimson, and sunshine yellow. Instantly brightens living rooms and entrance foyers.",
      price: 1099,
      discountPrice: 849,
      section: "handmade",
      category: "Handmade Decoration Items",
      sizes: ["20 in Diameter", "24 in Diameter"],
      colors: ["Multicolor"],
      stock: 5,
      images: ["/images/floral-woolen-rangoli.jpg"],
      published: true,
      featured: false,
      newArrival: true,
      bestSeller: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-velvet-lilies",
      name: "Velvet Pipe-Cleaner Lily Bouquet",
      slug: "velvet-pipe-cleaner-lily-bouquet",
      description:
        "Forever-blooming handmade lily stems crafted from soft plush chenille velvet in cobalt blue, royal purple, blush pink, and warm peach. A thoughtful zero-maintenance handmade gift.",
      price: 599,
      discountPrice: 449,
      section: "handmade",
      category: "Handmade Gifts",
      sizes: ["Single Stem", "Bouquet of 3", "Bouquet of 5"],
      colors: ["Assorted Pastels & Brights"],
      stock: 15,
      images: ["/images/velvet-lily-bouquet.jpg"],
      published: true,
      featured: false,
      newArrival: true,
      bestSeller: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "prod-pearl-motifs",
      name: "Pearl & Emerald Beaded Decorative Motifs",
      slug: "pearl-emerald-beaded-decorative-motifs",
      description:
        "Set of 7 handmade kundan-style medallions woven with ivory pearls, turquoise seed beads, and emerald stones. Ideal for blouse embellishments, torans, festive gifting, and DIY decor.",
      price: 499,
      discountPrice: 379,
      section: "handmade",
      category: "Customized Handmade Products",
      sizes: ["Set of 7", "Custom Quantity"],
      colors: ["Pearl, Turquoise & Emerald"],
      stock: 12,
      images: ["/images/pearl-beaded-motifs.jpg"],
      published: true,
      featured: false,
      newArrival: false,
      bestSeller: false,
      createdAt: ts,
      updatedAt: ts,
    },
  ];
}

function buildInitialDatabase(): StoreDatabase {
  const ts = nowIso();
  return {
    admins: [],
    sessions: [],
    products: buildInitialProducts(),
    orders: [],
    enquiries: [],
    reviews: [
      {
        id: "rev-1",
        customerName: "Ananya Patil",
        rating: 5,
        comment:
          "Ordered the pastel blush lehenga with custom measurements and it fit like a dream. The pearl border and latkans look even prettier in person!",
        productTag: "Pastel Blush Floral Net Lehenga",
        createdAt: ts,
      },
      {
        id: "rev-2",
        customerName: "Sneha Deshmukh",
        rating: 5,
        comment:
          "The crochet rose & pearl mala became the highlight of our festive pooja setup. So neat, sturdy, and beautifully packed.",
        productTag: "Handcrafted Crochet Rose & Pearl Mala",
        createdAt: ts,
      },
      {
        id: "rev-3",
        customerName: "Rutuja Kulkarni",
        rating: 5,
        comment:
          "Ordered the reusable lotus diya mats and a rose mirror kurti. Sakshi was super helpful on WhatsApp and delivered right on time!",
        productTag: "Velvet Lotus Festive Diya Mats",
        createdAt: ts,
      },
    ],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function readDb(): StoreDatabase {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildInitialDatabase();
    writeDb(initial);
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf-8");
  const parsed = JSON.parse(raw) as StoreDatabase;

  // Ensure all top-level fields exist
  parsed.admins = Array.isArray(parsed.admins) ? parsed.admins : [];
  parsed.sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
  parsed.products = Array.isArray(parsed.products) ? parsed.products : [];
  parsed.orders = Array.isArray(parsed.orders) ? parsed.orders : [];
  parsed.enquiries = Array.isArray(parsed.enquiries) ? parsed.enquiries : [];
  parsed.reviews = Array.isArray(parsed.reviews) ? parsed.reviews : [];
  parsed.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };

  // Prune expired sessions lazily
  const now = Date.now();
  parsed.sessions = parsed.sessions.filter(
    (s) => new Date(s.expiresAt).getTime() > now
  );

  return parsed;
}

export function writeDb(db: StoreDatabase): void {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function mutateDb<T>(fn: (db: StoreDatabase) => T): T {
  const db = readDb();
  const result = fn(db);
  writeDb(db);
  return result;
}
