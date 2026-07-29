// Product catalog for the indie tech gadgets drop storefront
const PRODUCTS = [
  {
    id: 1,
    name: "Pebble Synth Mini",
    category: "Audio",
    price: 189,
    stock: 8,
    rating: 4.8,
    image: "assets\\3237030978467116.jpg",
    description: "A pocket-sized analog synth with a brass-cast chassis and three oscillators. Hand-assembled in a garage workshop, limited to 300 units."
  },
  {
    id: 2,
    name: "Lumen Desk Lamp 2",
    category: "Desk",
    price: 145,
    stock: 5,
    rating: 4.6,
    image: "assets\\Bright Clamp Desk Lamp for Home Office & Zoom Lighting.jpg",
    description: "A CNC-milled aluminum task lamp with tunable white light and a capacitive touch dial. Designed and machined by a two-person studio."
  },
  {
    id: 3,
    name: "Orbit Mechanical Keypad",
    category: "Desk",
    price: 220,
    stock: 3,
    rating: 4.9,
    image: "assets\\Motospeed Mechanical Numeric Keypad Hot-Swap GATERON Switch Wired Gaming Keypad RGB Backlit PBT Keycap 21 Keys Mini Numpad Portable Keypad Extended Layout(Gateron Blue).jpg",
    description: "A split ortholinelectric keypad with hot-swap switches and a walnut wrist rest. Open-source firmware, built for typists who count keystrokes."
  },
  {
    id: 4,
    name: "Hummingbird Earbuds",
    category: "Audio",
    price: 160,
    stock: 12,
    rating: 4.7,
    image: "https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=800",
    description: "Hand-tuned balanced-armature earbuds with a woven paracord cable and a machined steel case. Neutral sound, indie price."
  },
  {
    id: 5,
    name: "Tide Smart Strap",
    category: "Wearables",
    price: 95,
    stock: 6,
    rating: 4.5,
    image: "https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=800",
    description: "A minimalist activity tracker woven into a recycled-nylon strap. No screen, just haptic nudges. Charges in sunlight."
  },
  {
    id: 6,
    name: "Forge Mini Speaker",
    category: "Audio",
    price: 130,
    stock: 15,
    rating: 4.4,
    image: "assets\\Limited-time deal_ Portable Bluetooth Speaker….jpg",
    description: "A cast-concrete Bluetooth speaker with a single full-range driver and a leather pull-tab. Surprisingly loud for its size."
  },
  {
    id: 7,
    name: "Glance E-Ink Badge",
    category: "Wearables",
    price: 60,
    stock: 20,
    rating: 4.3,
    image: "assets\\glance e link bage.jpg",
    description: "A programmable e-ink name badge with a magnetic clasp. Flash your name, a QR code, or a pixel doodle from the companion app."
  },
  {
    id: 8,
    name: "Coil Cable Organizer",
    category: "Desk",
    price: 35,
    stock: 25,
    rating: 4.2,
    image: "assets\\Fnochy 6pcs Magnetic Cable Organizer,Desktop Cable Management Clips for Phone Charger USB Data Cords,Cord Holder Wire Organizer for Office Home Desk Accessories,Strong Adhesive Durable Plastic Design….jpg",
    description: "A weighted silicone cable dock with magnetic anchors. Keeps your desk edge tidy without a single strip of adhesive."
  },
  {
    id: 9,
    name: "Aurora Ring Light",
    category: "Wearables",
    price: 280,
    stock: 2,
    rating: 5.0,
    image:"assets\\What's the difference between the Spectrum Aurora ring lights_.jpg",
    description: "The flagship of the drop. A hand-set LED ring with gesture control and a brushed-titanium band. Numbered individually, never restocked."
  }
];

// Drop launch target (used by the countdown timer)
const DROP_LAUNCH_DATE = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000 + 39 * 60 * 1000).getTime();
