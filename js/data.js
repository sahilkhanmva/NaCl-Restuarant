/* ==========================================================================
   NaCl Restaurant — Burhanpur
   Master Content & Configuration File (js/data.js)
   Edit dishes, prices in ₹, cocktails, offers, hours, address, and contact
   details here without touching any HTML or CSS layout.
   ========================================================================== */

window.NACL_DATA = {
  heroDishesVersion: "2026-12-17-v5",
  restaurant: {
    name: "NaCl Restaurant",
    shortName: "NaCl",
    logo: "/assets/aistudio/logo-BPx9bObO_46ae46e6.png",
    tagline: "THE CHOICE IS EASY WHEN IT'S REAL FOOD.",
    subtitle: "CONTEMPORARY KITCHEN & BAR · BURHANPUR",
    city: "Burhanpur",
    website: "https://naclburhanpur.com",
    address: "Near All Is Well Multi-Speciality Hospital, Mohammadpura, Madhya Pradesh-450331",
    phone: "+91 7692844444",
    whatsapp: "+917692844444",
    email: "info@naclburhanpur.com",
    instagram: "@naclburhanpur",
    currency: "₹",
    seatingZones: ["Main Dining Room", "Open Fire Counter", "Courtyard Cabana", "The Salt Bar"]
  },

  openingHours: {
    summary: "OPEN DAILY · 12:00 PM – 11:30 PM",
    lunch: "12:00 PM – 3:30 PM",
    dinner: "6:30 PM – 11:30 PM",
    weekendBrunch: "Sat & Sun · 12:00 PM – 4:00 PM",
    days: [
      { day: "Monday", hours: "12:00 PM – 11:00 PM", open24hIndex: [12, 23] },
      { day: "Tuesday", hours: "12:00 PM – 11:00 PM", open24hIndex: [12, 23] },
      { day: "Wednesday", hours: "12:00 PM – 11:30 PM", open24hIndex: [12, 23.5] },
      { day: "Thursday", hours: "12:00 PM – 11:30 PM", open24hIndex: [12, 23.5] },
      { day: "Friday", hours: "12:00 PM – 12:00 AM", open24hIndex: [12, 24] },
      { day: "Saturday", hours: "12:00 PM – 12:00 AM", open24hIndex: [12, 24] },
      { day: "Sunday", hours: "12:00 PM – 11:30 PM", open24hIndex: [12, 23.5] }
    ]
  },

  navigation: {
    links: [
      { label: "Home", href: "#hero" },
      { label: "Pre-Order", href: "#set-table" },
      { label: "Kitchen", href: "#kitchen" },
      { label: "Drinks", href: "#cocktails" },
      { label: "Menu", href: "#menu-book" }
    ],
    cta: {
      label: "Book a Table",
      href: "#booking"
    }
  },

  marqueeItems: [
    "OPEN DAILY 12:00 PM – 11:30 PM",
    "LALBAGH ROAD, BURHANPUR",
    "LIVE CHARCOAL GRILL EVERY EVENING",
    "WEEKEND REAL FOOD BRUNCH · SAT & SUN",
    "CRAFT COCKTAILS & ZERO-PROOF SPRITZES",
    "PRE-ORDER YOUR TABLE ONLINE"
  ],

  /* ------------------------------------------------------------------------
     8 Signature Dishes (all prices in ₹)
     Swap `image: ""` with a path like `"assets/img/dish-dal.jpg"` anytime.
     Optional `imageThumb` loads first, then swaps to `image` once decoded.
     ------------------------------------------------------------------------ */
  dishes: [
    {
      id: "dish-01",
      number: "01",
      name: "Paneer Pakoda",
      titleTop: "PANEER",
      titleHighlight: "PAKODA",
      category: "To Start",
      diet: "veg",
      price: 285,
      shortDesc: "Crisp golden herb-crusted Malwa paneer cubes fried until crunchy outside and tender inside, served with cool mint-chilli dip.",
      notes: "Served hot · House spiced batter & cool dip",
      ingredients: ["Malwa Paneer", "Crisp Herb Crust", "Roasted Cumin", "Chilli Dip", "Fresh Parsley"],
      spiceSprites: [
        { type: "chilli", label: "Red Chilli" },
        { type: "garlic", label: "Spiced Garlic" },
        { type: "leaf", label: "Fresh Parsley" },
        { type: "lime", label: "Fresh Lime" },
        { type: "pepper", label: "Black Pepper" },
        { type: "anise", label: "Warm Spice" }
      ],
      placeholderColor: "#A64B17",
      imageThumb: "/assets/aistudio/Paneer_Pakoda_378caa7f.jpg",
      image: "/assets/aistudio/Paneer_Pakoda_378caa7f.jpg"
    },
    {
      id: "dish-02",
      number: "02",
      name: "Caesar Salad",
      titleTop: "CAESAR",
      titleHighlight: "SALAD",
      category: "Fresh & Crisp",
      diet: "veg",
      price: 295,
      shortDesc: "Chilled crunchy romaine tossed in velvety garlic-parmesan dressing with toasted sourdough croutons, shaved aged cheese, and cracked black pepper.",
      notes: "Crisp leaves · House toasted sourdough croutons",
      ingredients: ["Crisp Romaine", "Sourdough Croutons", "Shaved Parmesan", "Creamy Dressing", "Black Pepper"],
      spiceSprites: [
        { type: "garlic", label: "Roasted Garlic" },
        { type: "pepper", label: "Black Pepper" },
        { type: "leaf", label: "Crisp Romaine" },
        { type: "lime", label: "Lemon Zest" },
        { type: "cardamom", label: "Herb Seasoning" },
        { type: "chilli", label: "Pepper Flake" }
      ],
      placeholderColor: "#3D5A2C",
      imageThumb: "/assets/aistudio/Caesar_Salad_84ae5141.jpg",
      image: "/assets/aistudio/Caesar_Salad_84ae5141.jpg"
    },
    {
      id: "dish-03",
      number: "03",
      name: "Tandoori Pomfret",
      titleTop: "TANDOORI",
      titleHighlight: "POMFRET",
      category: "From the Charcoal",
      diet: "non-veg",
      price: 695,
      shortDesc: "Whole silver pomfret scored and marinated in smoked Kashmiri chilli, ajwain, and ginger-garlic, blistered over glowing coals with onion rings and mint chutney.",
      notes: "Whole tandoor-roasted fish · Charred lemon & mint chutney",
      ingredients: ["Whole Pomfret", "Kashmiri Chilli", "Roasted Ajwain", "Charred Lemon", "Mint Chutney"],
      spiceSprites: [
        { type: "chilli", label: "Kashmiri Chilli" },
        { type: "lime", label: "Charred Lemon" },
        { type: "garlic", label: "Ginger Garlic" },
        { type: "leaf", label: "Mint Chutney" },
        { type: "pepper", label: "Black Pepper" },
        { type: "anise", label: "Whole Masala" }
      ],
      placeholderColor: "#7A1C24",
      imageThumb: "/assets/aistudio/Tandoori_Pomfret_38e188e3.jpg",
      image: "/assets/aistudio/Tandoori_Pomfret_38e188e3.jpg"
    },
    {
      id: "dish-04",
      number: "04",
      name: "Lemon Coriander Soup",
      titleTop: "LEMON CORIANDER",
      titleHighlight: "SOUP",
      category: "Warming Broths",
      diet: "veg",
      price: 195,
      shortDesc: "Bright, fragrant coriander and zesty lemon broth infused with crushed ginger, white pepper, and fresh garden herbs finished with herb oil.",
      notes: "Light & uplifting · Simmered fresh to order",
      ingredients: ["Fresh Coriander", "Zesty Lemon", "Crushed Ginger", "Herb Infused Oil", "White Pepper"],
      spiceSprites: [
        { type: "lime", label: "Zesty Lemon" },
        { type: "leaf", label: "Fresh Coriander" },
        { type: "garlic", label: "Garlic & Ginger" },
        { type: "pepper", label: "White Pepper" },
        { type: "cardamom", label: "Garden Herbs" },
        { type: "chilli", label: "Green Chilli" }
      ],
      placeholderColor: "#3B5E28",
      imageThumb: "/assets/aistudio/Lemon_Coriander_Soup_1c3d2534.jpg",
      image: "/assets/aistudio/Lemon_Coriander_Soup_1c3d2534.jpg"
    },
    {
      id: "dish-05",
      number: "05",
      name: "Noorani Paneer Tikka",
      titleTop: "NOORANI PANEER",
      titleHighlight: "TIKKA",
      category: "From the Tandoor",
      diet: "veg",
      price: 365,
      shortDesc: "Royal marinated cottage cheese skewered with sweet red onions and bell peppers, char-kissed in the clay oven and served with vibrant green chutney.",
      notes: "Live charcoal skewers · Onion laccha & mint chutney",
      ingredients: ["Soft Paneer", "Bell Peppers", "Kashmiri Masala", "Laccha Onions", "Green Chutney"],
      spiceSprites: [
        { type: "chilli", label: "Kashmiri Chilli" },
        { type: "lime", label: "Lemon Wedge" },
        { type: "garlic", label: "Roasted Garlic" },
        { type: "leaf", label: "Mint Chutney" },
        { type: "cardamom", label: "Cardamom" },
        { type: "pepper", label: "Black Pepper" }
      ],
      placeholderColor: "#9B3418",
      imageThumb: "/assets/aistudio/Noorani_Paneer_Tikka_08f5049a.jpg",
      image: "/assets/aistudio/Noorani_Paneer_Tikka_08f5049a.jpg"
    },
    {
      id: "dish-06",
      number: "06",
      name: "Hara Bhara Kebab",
      titleTop: "HARA BHARA",
      titleHighlight: "KEBAB",
      category: "To Start",
      diet: "veg",
      price: 295,
      shortDesc: "Pan-seared emerald medallions of baby spinach, sweet green peas, and roasted chana masala crowned with crisp golden cashew halves.",
      notes: "Pan-seared crisp · Stuffed dry-fruit centre",
      ingredients: ["Baby Spinach", "Green Peas", "Roasted Cashew", "Cardamom Spice", "Mint Relish"],
      spiceSprites: [
        { type: "leaf", label: "Baby Spinach" },
        { type: "cardamom", label: "Green Cardamom" },
        { type: "garlic", label: "Garlic Ginger" },
        { type: "lime", label: "Tangy Lime" },
        { type: "pepper", label: "Cracked Pepper" },
        { type: "anise", label: "Garam Masala" }
      ],
      placeholderColor: "#3D4F2F",
      imageThumb: "/assets/aistudio/Hara_Bhara_Kebab_6ac2cb65.jpg",
      image: "/assets/aistudio/Hara_Bhara_Kebab_6ac2cb65.jpg"
    },
    {
      id: "dish-07",
      number: "07",
      name: "Cream of Chicken Soup",
      titleTop: "CREAM OF",
      titleHighlight: "CHICKEN SOUP",
      category: "Warming Broths",
      diet: "non-veg",
      price: 245,
      shortDesc: "Velvety slow-simmered chicken velouté studded with tender poached chicken morsels, crushed Tellicherry black pepper, and fresh parsley.",
      notes: "Rich & comforting · Cracked black pepper & warm bread",
      ingredients: ["Poached Chicken", "Velvety Cream", "Tellicherry Pepper", "Fresh Parsley", "Slow Stock"],
      spiceSprites: [
        { type: "pepper", label: "Tellicherry Pepper" },
        { type: "garlic", label: "Roasted Garlic" },
        { type: "leaf", label: "Fresh Parsley" },
        { type: "cardamom", label: "Bay & Mace" },
        { type: "anise", label: "Warm Stock" },
        { type: "lime", label: "Herb Butter" }
      ],
      placeholderColor: "#6E5438",
      imageThumb: "/assets/aistudio/Cream_of_Chicken_Soup_fca20844.png",
      image: "/assets/aistudio/Cream_of_Chicken_Soup_fca20844.png"
    },
    {
      id: "dish-08",
      number: "08",
      name: "Dragon Chicken",
      titleTop: "DRAGON",
      titleHighlight: "CHICKEN",
      category: "From the Wok",
      diet: "non-veg",
      price: 385,
      shortDesc: "Crisp wok-fried chicken strips glazed in fiery garlic-chilli reduction with whole dried red chillies, roasted cashews, bell peppers, and spring onions.",
      notes: "High-flame wok classic · Cashews & dried red chilli",
      ingredients: ["Crisp Chicken", "Dried Red Chilli", "Roasted Cashews", "Bell Peppers", "Burnt Garlic Sauce"],
      spiceSprites: [
        { type: "chilli", label: "Dried Red Chilli" },
        { type: "garlic", label: "Burnt Garlic" },
        { type: "anise", label: "Five Spice" },
        { type: "pepper", label: "Crushed Pepper" },
        { type: "leaf", label: "Spring Onion" },
        { type: "lime", label: "Tangy Glaze" }
      ],
      placeholderColor: "#8C2214",
      imageThumb: "/assets/aistudio/Dragon_Chicken_af20b7bb.png",
      image: "/assets/aistudio/Dragon_Chicken_af20b7bb.png"
    }
  ],

  /* ------------------------------------------------------------------------
     Section 2: Set Your Own Table (Pre-Order Catalog & Tabs)
     All prices in ₹. Swap `image: ""` with `"assets/img/..."` anytime.
     ------------------------------------------------------------------------ */
  preOrder: {
    tabs: [
      { id: "to-start", label: "To start" },
      { id: "from-the-wok", label: "From the wok" },
      { id: "from-the-roast", label: "From the roast" },
      { id: "noodles-rice", label: "Noodles & rice" },
      { id: "something-sweet", label: "Something sweet" }
    ],
    items: [
      {
        id: "dish-01",
        tab: "to-start",
        name: "Paneer Pakoda",
        diet: "veg",
        price: 285,
        shortDesc: "Crisp golden herb-crusted Malwa paneer cubes fried until crunchy outside and tender inside, served with cool mint-chilli dip.",
        placeholderColor: "#A64B17",
        image: "/assets/aistudio/Paneer_Pakoda_378caa7f.jpg"
      },
      {
        id: "dish-02",
        tab: "to-start",
        name: "Caesar Salad",
        diet: "veg",
        price: 295,
        shortDesc: "Chilled crunchy romaine tossed in velvety garlic-parmesan dressing with toasted sourdough croutons and shaved parmesan.",
        placeholderColor: "#3D5A2C",
        image: "/assets/aistudio/Caesar_Salad_84ae5141.jpg"
      },
      {
        id: "dish-04",
        tab: "to-start",
        name: "Lemon Coriander Soup",
        diet: "veg",
        price: 195,
        shortDesc: "Bright, fragrant coriander and zesty lemon broth infused with crushed ginger, white pepper, and fresh herb oil.",
        placeholderColor: "#3B5E28",
        image: "/assets/aistudio/Lemon_Coriander_Soup_1c3d2534.jpg"
      },
      {
        id: "dish-06",
        tab: "to-start",
        name: "Hara Bhara Kebab",
        diet: "veg",
        price: 295,
        shortDesc: "Pan-seared emerald medallions of baby spinach, sweet green peas, and roasted chana masala crowned with golden cashews.",
        placeholderColor: "#3D4F2F",
        image: "/assets/aistudio/Hara_Bhara_Kebab_6ac2cb65.jpg"
      },
      {
        id: "dish-07",
        tab: "to-start",
        name: "Cream of Chicken Soup",
        diet: "non-veg",
        price: 245,
        shortDesc: "Velvety slow-simmered chicken velouté studded with tender poached chicken morsels, crushed black pepper, and parsley.",
        placeholderColor: "#6E5438",
        image: "/assets/aistudio/Cream_of_Chicken_Soup_fca20844.png"
      },
      {
        id: "dish-08",
        tab: "from-the-wok",
        name: "Dragon Chicken",
        diet: "non-veg",
        price: 385,
        shortDesc: "Crisp wok-fried chicken strips glazed in fiery garlic-chilli reduction with dried red chillies, cashews, and bell peppers.",
        placeholderColor: "#8C2214",
        image: "/assets/aistudio/Dragon_Chicken_af20b7bb.png"
      },
      {
        id: "po-prawns",
        tab: "from-the-wok",
        name: "Pepper Butter Prawns",
        diet: "non-veg",
        price: 795,
        shortDesc: "Wild tiger prawns tossed at full flame with Tellicherry black pepper, curry leaf butter, and garlic crisps.",
        placeholderColor: "#6B2418",
        image: ""
      },
      {
        id: "po-tofu",
        tab: "from-the-wok",
        name: "Chilli Garlic Greens",
        diet: "veg",
        price: 445,
        shortDesc: "Wok-seared baby bok choy, crisp tofu, and shiitake in blistered garlic and red chilli oil.",
        placeholderColor: "#34592B",
        image: ""
      },
      {
        id: "dish-03",
        tab: "from-the-roast",
        name: "Tandoori Pomfret",
        diet: "non-veg",
        price: 695,
        shortDesc: "Whole silver pomfret scored and marinated in smoked Kashmiri chilli and ajwain, blistered over coals with mint chutney.",
        placeholderColor: "#7A1C24",
        image: "/assets/aistudio/Tandoori_Pomfret_38e188e3.jpg"
      },
      {
        id: "dish-05",
        tab: "from-the-roast",
        name: "Noorani Paneer Tikka",
        diet: "veg",
        price: 365,
        shortDesc: "Royal marinated cottage cheese skewered with sweet red onions and bell peppers, char-kissed in the clay oven.",
        placeholderColor: "#9B3418",
        image: "/assets/aistudio/Noorani_Paneer_Tikka_08f5049a.jpg"
      },
      {
        id: "po-chicken",
        tab: "from-the-roast",
        name: "Charcoal Half Chicken",
        diet: "non-veg",
        price: 625,
        shortDesc: "24-hour spice-brined bird roasted slow over fruitwood coals with charred lime and garlic butter.",
        placeholderColor: "#7D2C16",
        image: ""
      },
      {
        id: "po-hakka",
        tab: "noodles-rice",
        name: "Burnt Garlic Noodles",
        diet: "veg",
        price: 385,
        shortDesc: "Hand-tossed noodles with crisp golden garlic, scallions, charred peppers, and dark soy.",
        placeholderColor: "#7E481C",
        image: ""
      },
      {
        id: "po-pulao",
        tab: "noodles-rice",
        name: "Burhanpuri Smoked Pulao",
        diet: "veg",
        price: 455,
        shortDesc: "Aged basmati cooked with caramelised onions, roasted cashews, saffron, and whole garam masala.",
        placeholderColor: "#A3681B",
        image: ""
      },
      {
        id: "po-dan-noodles",
        tab: "noodles-rice",
        name: "Chilli Oil Pulling Noodles",
        diet: "non-veg",
        price: 475,
        shortDesc: "Silky wheat ribbons dressed in house chilli oil, minced spiced lamb, crushed peanuts, and greens.",
        placeholderColor: "#8B241A",
        image: ""
      },
      {
        id: "po-tres-leches",
        tab: "something-sweet",
        name: "Saffron Mawa Tres Leches",
        diet: "veg",
        price: 365,
        shortDesc: "Warm cardamom milk sponge soaked in three creams with Burhanpur mawa crumble and pistachios.",
        placeholderColor: "#B37A1E",
        image: ""
      },
      {
        id: "po-tart",
        tab: "something-sweet",
        name: "Sea Salt Chocolate Tart",
        diet: "veg",
        price: 345,
        shortDesc: "70% dark ganache in a toasted hazelnut crust finished with flaky sea salt and roasted cacao.",
        placeholderColor: "#422119",
        image: ""
      },
      {
        id: "po-jalebi",
        tab: "something-sweet",
        name: "Crisp Jalebi & Rabri",
        diet: "veg",
        price: 315,
        shortDesc: "Hot saffron-soaked spirals served over chilled reduced milk thickened with pistachio slivers.",
        placeholderColor: "#C47E14",
        image: ""
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Section 3: Kitchen Video & 4 Combo Cards
     Swap videoSrc / videoMobileSrc with paths in assets/video/ when ready.
     ------------------------------------------------------------------------ */
  kitchen: {
    eyebrow: "THE KITCHEN",
    headlineLine1: "CLEAN FLAVOURS, FIERCE FIRE,",
    headlineHighlight: "HONEST",
    headlineLine2Suffix: "INGREDIENTS",
    description: "No clutter, no shortcuts. A seasoned grill, live charcoal embers, and honest ingredients — cooked fresh to order on our line.",
    ctaLabel: "SEE THE MENU",
    ctaHref: "#menu-book",
    captionIndex: "01",
    captionLabel: "FULL FLAME · LIVE FROM THE LINE",
    videoSrc: "https://youtu.be/ot0SL6azcCA?si=meToIgy7iiygIG3O",
    videoMobileSrc: "https://youtu.be/ot0SL6azcCA?si=meToIgy7iiygIG3O",
    posterImage: "",
    combos: [
      {
        id: "combo-01",
        tag: "Chef's pick",
        station: "Charcoal",
        rating: "4.9",
        reviews: "1.8K",
        title: "NACL SMALL PLATES BOX",
        includes: "4 starters · 2 coolers · for 2",
        oldPrice: 1990,
        price: 1499,
        placeholderColor: "#5C2212",
        image: ""
      },
      {
        id: "combo-02",
        tag: "Signature",
        station: "Tandoor",
        rating: "4.9",
        reviews: "2.1K",
        title: "BURHANPUR GRILL FEAST",
        includes: "Galouti · Paneer · Dal NaCl · 2 naans",
        oldPrice: 2750,
        price: 2099,
        placeholderColor: "#7A1C24",
        image: ""
      },
      {
        id: "combo-03",
        tag: "Date night",
        station: "Wok & Bar",
        rating: "4.8",
        reviews: "1.6K",
        title: "FIRE & SPRITZ FOR TWO",
        includes: "2 grill mains · garlic naan · 2 spritzes",
        oldPrice: 2490,
        price: 1950,
        placeholderColor: "#3D1712",
        image: ""
      },
      {
        id: "combo-04",
        tag: "Group",
        station: "Sharing",
        rating: "5.0",
        reviews: "940",
        title: "FAMILY TABLE FOR SIX",
        includes: "6 starters · 6 mains · breads · desserts",
        oldPrice: 6890,
        price: 5199,
        placeholderColor: "#48261B",
        image: ""
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Section 4: Dining Photo Strips
     Swap `image: ""` with `"assets/img/..."` anytime.
     ------------------------------------------------------------------------ */
  dining: {
    eyebrow: "FOOD & DRINKS",
    subtitle: "A concise kitchen menu: honest plates built around clean ingredients and careful fire.",
    defaultOpenIndex: 1,
    strips: [
      {
        id: "strip-01",
        label: "CHARCOAL GRILL",
        title: "Charcoal Grill",
        kicker: "NACL BURHANPUR",
        caption: "Live coals, smoked marinades, and blistered spices straight off the iron.",
        placeholderColor: "#4E2216",
        image: ""
      },
      {
        id: "strip-02",
        label: "SMALL PLATES",
        title: "Small Plates",
        kicker: "NACL BURHANPUR",
        caption: "Handcrafted galouti sliders, crisp lotus stem, and shareable starters.",
        placeholderColor: "#6B2418",
        image: ""
      },
      {
        id: "strip-03",
        label: "LIVE FLAME",
        title: "Live Flame",
        kicker: "NACL BURHANPUR",
        caption: "High-heat searing and aromatic tempering cooked fresh to order.",
        placeholderColor: "#8A3614",
        image: ""
      },
      {
        id: "strip-04",
        label: "HAND-TOSSED",
        title: "Hand-Tossed",
        kicker: "NACL BURHANPUR",
        caption: "Pulled noodles, aged basmati pulao, and wok-charred greens.",
        placeholderColor: "#3D4728",
        image: ""
      },
      {
        id: "strip-05",
        label: "SOURDOUGH NAAN",
        title: "Sourdough Naan",
        kicker: "NACL BURHANPUR",
        caption: "Blistered clay-oven flatbreads paired with creamy burrata and herb oils.",
        placeholderColor: "#6F4322",
        image: ""
      },
      {
        id: "strip-06",
        label: "SPICE PANTRY",
        title: "Spice Pantry",
        kicker: "NACL BURHANPUR",
        caption: "Single-origin Tellicherry pepper, Malwa chillies, and house-roasted masalas.",
        placeholderColor: "#7A1C24",
        image: ""
      },
      {
        id: "strip-07",
        label: "SLOW SIMMER",
        title: "Slow Simmer",
        kicker: "NACL BURHANPUR",
        caption: "24-hour black urad dal and copper-pot gravies finished with burnt garlic ghee.",
        placeholderColor: "#52281E",
        image: ""
      },
      {
        id: "strip-08",
        label: "THE SALT BAR",
        title: "The Salt Bar",
        kicker: "NACL BURHANPUR",
        caption: "Zero-proof botanical spritzes, kokum coolers, and signature evening pours.",
        placeholderColor: "#3B1E2E",
        image: ""
      },
      {
        id: "strip-09",
        label: "LONG TABLES",
        title: "Long Tables",
        kicker: "NACL BURHANPUR",
        caption: "Warm courtyard seating built for unhurried family dinners and celebrations.",
        placeholderColor: "#2C2421",
        image: ""
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Section 5: Cocktail & Cooler Reel Configuration
     ------------------------------------------------------------------------ */
  cocktailReel: {
    eyebrow: "THE SALT BAR · BURHANPUR",
    typingWords: ["SMOKED", "BOTANICAL", "SPICED", "ELECTRIC"],
    headlinePrefixLead: "",
    headlineSuffix: "POURS.",
    ribbonItems: [
      "TAPTI SUNSET SOUR",
      "BURHANPUR ROSE NEGRONI",
      "SMOKED KOKUM MARGARITA",
      "ZERO-PROOF SPRITZES",
      "GOLDEN HOUR · TUE TO THU",
      "THE SALT BAR",
      "SMOKED JAMUN FIZZ"
    ],
    scrollPrompt: "SCROLL"
  },

  /* ------------------------------------------------------------------------
     8 Craft Cocktails & Zero-Proof Pours (all prices in ₹)
     ------------------------------------------------------------------------ */
  cocktails: [
    {
      id: "drink-01",
      number: "01",
      name: "Tapti Sunset Sour",
      tag: "Signature",
      spirit: "Bourbon & Blood Orange",
      price: 545,
      description: "Small-batch bourbon shaken with blood orange reduction, fresh lime, and a smoked cinnamon mist.",
      placeholderColor: "#9E2A1C",
      image: ""
    },
    {
      id: "drink-02",
      number: "02",
      name: "Burhanpur Rose Negroni",
      tag: "Bitter & Floral",
      spirit: "Craft Gin & Rose Vermouth",
      price: 595,
      description: "Botanical gin stirred with Campari and sweet vermouth infused overnight with local damask rose petals.",
      placeholderColor: "#7F1124",
      image: ""
    },
    {
      id: "drink-03",
      number: "03",
      name: "Smoked Kokum Margarita",
      tag: "House Favourite",
      spirit: "Reposado Tequila & Kokum",
      price: 575,
      description: "Aged tequila meets house-steeped kokum syrup, charred lime juice, and a black salt chilli rim.",
      placeholderColor: "#6C1628",
      image: ""
    },
    {
      id: "drink-04",
      number: "04",
      name: "Charred Pineapple Highball",
      tag: "Crisp & Tall",
      spirit: "White Rum & Ginger",
      price: 495,
      description: "Rum paired with flame-roasted pineapple cordial, house ginger ale, and toasted star anise.",
      placeholderColor: "#945F16",
      image: ""
    },
    {
      id: "drink-05",
      number: "05",
      name: "Spiced Tamarind Mule",
      tag: "Tangy & Bold",
      spirit: "Vodka & Tamarind Shrub",
      price: 485,
      description: "Clean vodka lifted by tamarind-jaggery shrub, fresh mint leaves, and crisp ginger beer.",
      placeholderColor: "#70391B",
      image: ""
    },
    {
      id: "drink-06",
      number: "06",
      name: "Cardamom Espresso Martini",
      tag: "After Dinner",
      spirit: "Vodka & Dark Roast",
      price: 565,
      description: "Freshly pulled espresso shaken hard with green cardamom liqueur and a salted vanilla crema.",
      placeholderColor: "#3B2219",
      image: ""
    },
    {
      id: "drink-07",
      number: "07",
      name: "Saffron Lychee Spritz",
      tag: "Zero-Proof",
      spirit: "Alcohol-Free Botanical",
      price: 345,
      description: "Cold-pressed lychee nectar, Kashmiri saffron threads, elderflower, and chilled sparkling tonic.",
      placeholderColor: "#B34B38",
      image: ""
    },
    {
      id: "drink-08",
      number: "08",
      name: "Smoked Jamun Fizz",
      tag: "Zero-Proof",
      spirit: "Alcohol-Free Seasonal",
      price: 325,
      description: "Crushed Indian black jamun muddled with roasted cumin, Himalayan rock salt, and sparkling soda.",
      placeholderColor: "#4D193B",
      image: ""
    }
  ],

  /* ------------------------------------------------------------------------
     4 Featured Offers & Seasonal Specials
     ------------------------------------------------------------------------ */
  offers: [
    {
      id: "offer-01",
      kicker: "Slow-simmered",
      eyebrow: "Saturday & Sunday · 12 PM – 4 PM",
      days: "Saturday & Sunday",
      title: "WEEKEND REAL FOOD BRUNCH",
      titleTop: "REAL FOOD",
      titleHighlight: "BRUNCH FEAST",
      highlight: "SAVE 25%",
      savingTop: "UP TO",
      savingMain: "25%",
      savingBottom: "OFF",
      description: "Four small plates, two signature mains, unlimited wood-fired breads, and two zero-proof spritzes.",
      priceNote: "₹1,499 for two",
      ctaLabel: "Reserve Brunch",
      ctaHref: "#booking",
      dishName: "Weekend Feast Platter",
      dishColor: "#8C2D19",
      themeColor: "#7B0B1F",
      image: ""
    },
    {
      id: "offer-02",
      kicker: "Pre-Order Perk",
      eyebrow: "Every Evening · 6:30 PM Onwards",
      days: "Every Evening",
      title: "SET YOUR TABLE EARLY",
      titleTop: "SET YOUR",
      titleHighlight: "TABLE EARLY",
      highlight: "FREE DESSERT",
      savingTop: "ON ORDERS",
      savingMain: "FREE",
      savingBottom: "DESSERT",
      description: "Build your pre-order online before you arrive and enjoy Saffron Mawa Tres Leches on the house.",
      priceNote: "Orders ₹1,800+",
      ctaLabel: "Build Your Table",
      ctaHref: "#set-table",
      dishName: "Saffron Tres Leches",
      dishColor: "#A65A1A",
      themeColor: "#5C2212",
      image: ""
    },
    {
      id: "offer-03",
      kicker: "The Salt Bar",
      eyebrow: "Tue – Thu · 5:30 PM – 7:30 PM",
      days: "Tuesday – Thursday",
      title: "GOLDEN HOUR AT THE BAR",
      titleTop: "GOLDEN HOUR",
      titleHighlight: "AT THE BAR",
      highlight: "2 FOR 1",
      savingTop: "SUNSET POUR",
      savingMain: "2 FOR 1",
      savingBottom: "COCKTAILS",
      description: "Order any signature cocktail or zero-proof cooler at The Salt Bar and your second round is on us.",
      priceNote: "Starting ₹485",
      ctaLabel: "Explore Drinks",
      ctaHref: "#cocktails",
      dishName: "Burhanpur Rose Negroni",
      dishColor: "#7F1124",
      themeColor: "#8E0D24",
      image: ""
    },
    {
      id: "offer-04",
      kicker: "Family Style",
      eyebrow: "4–6 Guests · All Week",
      days: "Daily Dinner · 4–6 Guests",
      title: "CHEF'S FIRE & FEAST TABLE",
      titleTop: "CHEF'S FIRE",
      titleHighlight: "& FEAST TABLE",
      highlight: "SAVE ₹950",
      savingTop: "SAVE",
      savingMain: "₹950",
      savingBottom: "ON FEAST",
      description: "Six-course sharing dinner with Galouti Sliders, Smoked Dal NaCl, Charred Paneer, and warm desserts.",
      priceNote: "₹2,999 flat",
      ctaLabel: "Book Group Feast",
      ctaHref: "#booking",
      dishName: "Six-Course Charcoal Spread",
      dishColor: "#6B2418",
      themeColor: "#46151C",
      image: ""
    }
  ],

  /* ------------------------------------------------------------------------
     Section 7: 3D Menu Book (NaCl Burhanpur Menu · https://naclburhanpur.com/menu)
     Swap any chapter `image: ""` with `"assets/img/..."` anytime.
     ------------------------------------------------------------------------ */
  menuBook: {
    eyebrow: "THE MENU",
    headingLeft: "OPEN THE",
    headingRight: "BOOK",
    coverLogo: "/assets/aistudio/logo-BPx9bObO_46ae46e6.png",
    coverTag: "FINE DINE RESTAURANT · BURHANPUR",
    coverHeadline: "THE REAL FOOD MENU",
    coverSubline: "Indian · Mughlai · Asian Wok · Sizzlers",
    welcomeTitle: "WELCOME TO",
    welcomeHighlight: "NACL",
    welcomeCopy:
      "Every plate at NaCl Burhanpur is cooked fresh to order over charcoal, clay oven, and high-flame wok — balanced spices, honest ingredients, zero shortcuts.",
    welcomeImageLabel: "Inside The Kitchen · Burhanpur",
    welcomeImageColor: "#5C2212",
    welcomeImage: "/assets/aistudio/Noorani_Paneer_Tikka_08f5049a.jpg",
    legendText: "Veg  ·  Non-veg  ·  ₹, taxes as applicable",
    chapters: [
      {
        id: "starters",
        chipLabel: "STARTERS",
        chapterLabel: "CHAPTER I",
        title: "SOUPS & STARTERS",
        stampText: "FIRE",
        subtitle: "Tandoor-kissed skewers, crisp bar bites, and warming broths",
        leftCaption: "Charcoal-blistered paneer tikkas & crisp lotus stem tossed fresh to order.",
        imageLabel: "Tandoori & Crispy Starters",
        imageColor: "#8C2D19",
        image: "/assets/aistudio/Hara_Bhara_Kebab_6ac2cb65.jpg",
        items: [
          {
            name: "Malai Paneer Tikka",
            desc: "Creamy cashew-cardamom cottage cheese seared over live coals",
            diet: "veg",
            price: 340
          },
          {
            name: "Adraki Shorba",
            desc: "Slow-simmered spiced tomato-ginger broth with crisp croutons",
            diet: "veg",
            price: 185
          },
          {
            name: "Hara Bhara Kebab",
            desc: "Pan-seared spinach, green pea, and stuffed dry-fruit medallions",
            diet: "veg",
            price: 295
          },
          {
            name: "Veg Galouti Kebab",
            desc: "Smoked melt-in-mouth lentil patties served on crisp ulte tawe paratha",
            diet: "veg",
            price: 325
          },
          {
            name: "Tandoori Murgh Tikka",
            desc: "Hung-curd and Kashmiri chilli marinated chicken charred in clay oven",
            diet: "non-veg",
            price: 410
          }
        ]
      },
      {
        id: "wok",
        chipLabel: "WOK & ASIAN",
        chapterLabel: "CHAPTER II",
        title: "ASIAN & WOK PLATES",
        stampText: "WOK",
        subtitle: "High-flame tosses, hand-folded momos, and crisp bar favourites",
        leftCaption: "Seasoned cast-iron wok flavours with burnt garlic, spring onion, and chilli oil.",
        imageLabel: "High-Flame Wok Station",
        imageColor: "#6B2418",
        image: "/assets/aistudio/Dragon_Chicken_af20b7bb.png",
        items: [
          {
            name: "Honey Chilli Lotus Stem",
            desc: "Crisp lotus root glazed with toasted sesame, ginger, and dried red chilli",
            diet: "veg",
            price: 335
          },
          {
            name: "Crispy Corn Salt & Pepper",
            desc: "Wok-tossed sweet corn kernels with scallions and crushed black pepper",
            diet: "veg",
            price: 275
          },
          {
            name: "Chilli Paneer Dry",
            desc: "Wok-seared cottage cheese, bell peppers, and house soy-chilli reduction",
            diet: "veg",
            price: 325
          },
          {
            name: "Tandoori Veg Momos",
            desc: "Char-finished dumplings brushed with smoky red masala butter",
            diet: "veg",
            price: 265
          },
          {
            name: "Chicken Chilli Fried Rice",
            desc: "Smoky wok-tossed basmati with tender chicken and burnt garlic",
            diet: "non-veg",
            price: 355
          }
        ]
      },
      {
        id: "mains",
        chipLabel: "MAIN COURSE",
        chapterLabel: "CHAPTER III",
        title: "TANDOORI & MAINS",
        stampText: "DAL",
        subtitle: "Copper-pot curries, rich makhani gravies, and blistered breads",
        leftCaption: "24-hour slow-simmered lentils and rich velvety makhani gravies finished with butter.",
        imageLabel: "Copper-Pot Gravies & Naan",
        imageColor: "#7A1C24",
        image: "/assets/aistudio/Tandoori_Pomfret_38e188e3.jpg",
        items: [
          {
            name: "Paneer Makhani",
            desc: "NaCl house classic: soft paneer in rich velvety tomato and butter gravy",
            diet: "veg",
            price: 365
          },
          {
            name: "Smoked Dal NaCl",
            desc: "24-hour slow-cooked black urad lentils finished with burnt garlic ghee",
            diet: "veg",
            price: 345
          },
          {
            name: "Tandoori Soya Chaap Masala",
            desc: "Charred soya medallions simmered in spiced onion-tomato masala",
            diet: "veg",
            price: 335
          },
          {
            name: "Murgh Lababdar",
            desc: "Charcoal chicken tikka folded into creamy roasted tomato cashew gravy",
            diet: "non-veg",
            price: 445
          },
          {
            name: "Butter Garlic Naan",
            desc: "Clay-oven blistered sourdough flatbread brushed with herb butter",
            diet: "veg",
            price: 95
          }
        ]
      },
      {
        id: "biryani",
        chipLabel: "BIRYANI & RICE",
        chapterLabel: "CHAPTER IV",
        title: "BIRYANI & DUM RICE",
        stampText: "DUM",
        subtitle: "Aged long-grain basmati sealed in dough pots with whole spices",
        leftCaption: "Fragrant saffron-infused basmati steamed on slow dum with caramelized shallots.",
        imageLabel: "Saffron Dum Biryani",
        imageColor: "#945F16",
        image: "/assets/aistudio/Paneer_Pakoda_378caa7f.jpg",
        items: [
          {
            name: "Hyderabadi Murgh Dum Biryani",
            desc: "Tender spiced chicken layered with saffron basmati, mint, and birista",
            diet: "non-veg",
            price: 445
          },
          {
            name: "Subz Dum Biryani",
            desc: "Garden vegetables and paneer steamed with kewra, rose water, and herbs",
            diet: "veg",
            price: 345
          },
          {
            name: "Burhanpuri Mutton Biryani",
            desc: "Slow-braised goat cuts folded into aromatic long-grain basmati",
            diet: "non-veg",
            price: 525
          },
          {
            name: "Kashmiri Veg Pulao",
            desc: "Mild saffron basmati tossed with roasted cashews, raisins, and saffron",
            diet: "veg",
            price: 285
          },
          {
            name: "Burhani Garlic Raita",
            desc: "Chilled whipped curd tempered with roasted cumin and burnt garlic",
            diet: "veg",
            price: 125
          }
        ]
      },
      {
        id: "desserts",
        chipLabel: "MEETHA & BAR",
        chapterLabel: "CHAPTER V",
        title: "KUCH MEETHA HO JAYE",
        stampText: "SWEET",
        subtitle: "Burhanpur sweets, warm classics, and zero-proof bar coolers",
        leftCaption: "Warm cardamom milk cakes and saffron-kissed pours to close the table.",
        imageLabel: "Desserts & Coolers",
        imageColor: "#4D193B",
        image: "/assets/aistudio/Caesar_Salad_84ae5141.jpg",
        items: [
          {
            name: "Saffron Mawa Tres Leches",
            desc: "Cardamom sponge soaked in three milks, pistachio crumble, rose petals",
            diet: "veg",
            price: 265
          },
          {
            name: "Warm Khoya Gulab Jamun",
            desc: "Two soft milk-solid dumplings steeped in warm cardamom saffron syrup",
            diet: "veg",
            price: 175
          },
          {
            name: "Sizzling Walnut Brownie",
            desc: "Dark chocolate brownie served hot on cast iron with vanilla bean scoop",
            diet: "veg",
            price: 295
          },
          {
            name: "Saffron Lychee Spritz",
            desc: "Cold-pressed lychee nectar, Kashmiri saffron, elderflower, sparkling tonic",
            diet: "veg",
            price: 245
          },
          {
            name: "Smoked Jamun Fizz",
            desc: "Crushed black jamun, roasted cumin, Himalayan salt, sparkling soda",
            diet: "veg",
            price: 225
          }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Section 8: Fire & Steam Video Wipe
     Swap `video: ""` / `videoMobile: ""` with `"assets/video/..."` anytime.
     ------------------------------------------------------------------------ */
  fireSteam: {
    topMarquee: [
      "FIRE & STEAM",
      "TWO STATIONS",
      "OPEN KITCHEN",
      "REAL FOOD BURHANPUR"
    ],
    bottomMarquee: [
      "CHARCOAL FLAME",
      "MADE TO ORDER",
      "COPPER POT DUM",
      "HONEST INGREDIENTS"
    ],
    headlineTop: "TWO STATIONS.",
    headlineHighlight: "ONE KITCHEN.",
    subtitle: "Watch both stations fire up from your table.",
    ctaLabel: "Book a reservation",
    ctaHref: "#booking",
    fire: {
      index: "01",
      label: "FIRE",
      caption: "CHARCOAL GRILL & LIVE WOK",
      placeholderColor: "#5C1B12",
      video: "",
      videoMobile: ""
    },
    steam: {
      index: "02",
      label: "STEAM",
      caption: "DUM POT & SLOW SIMMER",
      placeholderColor: "#23362B",
      video: "",
      videoMobile: ""
    }
  },

  /* ------------------------------------------------------------------------
     Section 9: Table Booking Form
     Swap any zone `image: ""` or `coverImage: ""` with `"assets/img/..."`
     ------------------------------------------------------------------------ */
  booking: {
    eyebrow: "RESERVATIONS · BURHANPUR",
    titleTop: "BOOK A",
    titleHighlight: "TABLE",
    subtitle: "Instant table request with pre-order & seating zone.",
    coverLabel: "Warm Courtyard & Live Fire Dining",
    coverColor: "#660718",
    coverImage: "",
    daysAhead: 7,
    minGuests: 1,
    maxGuests: 20,
    defaultGuests: 2,
    timeSlots: [
      { label: "12:30 PM", hour24: 12.5, session: "Lunch" },
      { label: "1:30 PM", hour24: 13.5, session: "Lunch" },
      { label: "2:30 PM", hour24: 14.5, session: "Lunch" },
      { label: "7:00 PM", hour24: 19.0, session: "Dinner" },
      { label: "7:45 PM", hour24: 19.75, session: "Dinner" },
      { label: "8:30 PM", hour24: 20.5, session: "Dinner" },
      { label: "9:15 PM", hour24: 21.25, session: "Dinner" },
      { label: "10:00 PM", hour24: 22.0, session: "Dinner" }
    ],
    zones: [
      {
        id: "zone-main",
        name: "Main Dining Room",
        caption: "Plush booths & ambient lighting",
        placeholderColor: "#7A1C24",
        image: ""
      },
      {
        id: "zone-fire",
        name: "Open Fire Counter",
        caption: "Front-row live flame & wok",
        placeholderColor: "#8C2D19",
        image: ""
      },
      {
        id: "zone-courtyard",
        name: "Courtyard Cabana",
        caption: "Breezy outdoor evening tables",
        placeholderColor: "#3D4728",
        image: ""
      },
      {
        id: "zone-bar",
        name: "The Salt Bar",
        caption: "High-top cocktails & coolers",
        placeholderColor: "#4D193B",
        image: ""
      }
    ]
  },

  /* ------------------------------------------------------------------------
     Footer Configuration
     ------------------------------------------------------------------------ */
  footer: {
    logo: "/assets/aistudio/logo-BPx9bObO_46ae46e6.png",
    brandName: "NaCl Restaurant",
    description:
      "Authentic Indian cuisine crafted with love, fresh ingredients, and traditional recipes. Real food for real people.",
    quickContactTitle: "Quick Contact",
    address: "Near All Is Well Multi-Speciality Hospital, Mohammadpura, Madhya Pradesh-450331",
    phone: "+91 7692844444",
    email: "info@naclburhanpur.com",
    hoursTitle: "Opening Hours",
    hoursDaysLabel: "Monday - Sunday",
    hoursTimeLabel: "10:30 AM - 10:30 PM",
    followLabel: "Follow Us",
    social: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com/naclburhanpur",
      youtube: "https://youtube.com"
    },
    madeInCity: "Burhanpur"
  },

  /* ------------------------------------------------------------------------
     Section Registry (Sections + Footer)
     Used in Phase 1 placeholders and subsequent section builds.
     ------------------------------------------------------------------------ */
  sections: [
    {
      id: "hero",
      number: "01",
      title: "Hero — Rotating Round Table",
      surface: "ember",
      summary: "Interactive rotating dining table featuring our 8 signature dishes with live ₹ pricing and opening status."
    },
    {
      id: "set-table",
      number: "02",
      title: "Set Your Own Table (Pre-Order)",
      surface: "white",
      summary: "Interactive visual table builder where guests pick dishes in ₹, adjust quantities, and attach them to a booking."
    },
    {
      id: "kitchen",
      number: "03",
      title: "Kitchen Video & Combo Cards",
      surface: "cream",
      summary: "Live-flame kitchen reel paired with curated meal combo cards and savings breakdowns."
    },
    {
      id: "dining-strips",
      number: "04",
      title: "Dining Photo Strips",
      surface: "white",
      summary: "Expandable vertical photo strip gallery showcasing grill stations, dining room mood, and plating craft."
    },
    {
      id: "cocktails",
      number: "05",
      title: "Cocktail & Cooler Reel",
      surface: "white",
      summary: "Horizontal card reel of 8 signature craft cocktails and zero-proof pours with bar mood marquee."
    },
    {
      id: "offers",
      number: "06",
      title: "Offers Slider",
      surface: "cream",
      summary: "Interactive carousel highlighting 4 curated dining offers, weekend brunch, and group feasts."
    },
    {
      id: "menu-book",
      number: "07",
      title: "3D Menu Book",
      surface: "white",
      summary: "Interactive page-flipping restaurant menu organized by chapters with veg/non-veg indicators and ₹ pricing."
    },
    {
      id: "fire-steam",
      number: "08",
      title: "Fire & Steam Video Wipe",
      surface: "cream",
      summary: "Interactive split-screen comparison slider contrasting live charcoal fire and slow-cooked kitchen craft."
    },
    {
      id: "booking",
      number: "09",
      title: "Table Booking Form",
      surface: "white",
      summary: "Instant reservation form with date, time slot, guest count, seating zone, and attached pre-order summary."
    }
  ]
};

/* ==========================================================================
   Live Admin Dashboard Override Loader (Browser-Safe)
   Merges saved edits from localStorage ("nacl_cms_overrides") over defaults
   before js/main.js initializes the public website.
   ========================================================================== */
(function applyNaClAdminOverrides() {
  if (typeof window === "undefined" || !window.NACL_DATA) return;
  try {
    window.NACL_DEFAULT_DATA = JSON.parse(JSON.stringify(window.NACL_DATA));
    if (typeof localStorage === "undefined") return;
    var raw = localStorage.getItem("nacl_cms_overrides");
    if (!raw) return;
    var overrides = JSON.parse(raw);
    if (!overrides || typeof overrides !== "object") return;

    function mergeDeep(target, source) {
      if (!source || typeof source !== "object" || Array.isArray(source)) return source;
      var out = Object.assign({}, target);
      Object.keys(source).forEach(function (key) {
        var val = source[key];
        if (Array.isArray(val)) {
          out[key] = val.slice();
        } else if (val && typeof val === "object" && out[key] && typeof out[key] === "object" && !Array.isArray(out[key])) {
          out[key] = mergeDeep(out[key], val);
        } else if (val !== undefined) {
          out[key] = val;
        }
      });
      return out;
    }

    // Automatically refresh legacy placeholder dishes & pre-order dishes if overrides predate the updated photos
    var targetVer = window.NACL_DATA.heroDishesVersion;
    if (targetVer && overrides.heroDishesVersion !== targetVer) {
      var savedDishes = Array.isArray(overrides.dishes) ? overrides.dishes : null;
      var looksLegacyDishes =
        !savedDishes ||
        !savedDishes.length ||
        savedDishes.some(function (d) {
          return !d || !d.image || d.name === "Smoked Dal NaCl" || d.name === "Burhanpuri Galouti Sliders";
        });
      if (looksLegacyDishes) {
        overrides.dishes = JSON.parse(JSON.stringify(window.NACL_DEFAULT_DATA.dishes));
      }

      var savedPreOrder = overrides.preOrder && Array.isArray(overrides.preOrder.items) ? overrides.preOrder.items : null;
      var looksLegacyPreOrder =
        !savedPreOrder ||
        !savedPreOrder.length ||
        savedPreOrder.some(function (item) {
          return item && (item.name === "Burhanpuri Galouti Sliders" || item.name === "Truffle Malai Broccoli");
        });
      if (looksLegacyPreOrder) {
        if (!overrides.preOrder || typeof overrides.preOrder !== "object") {
          overrides.preOrder = {};
        }
        overrides.preOrder.items = JSON.parse(JSON.stringify(window.NACL_DEFAULT_DATA.preOrder.items));
      }

      if (!overrides.kitchen || typeof overrides.kitchen !== "object") {
        overrides.kitchen = {};
      }
      if (!overrides.kitchen.videoSrc) {
        overrides.kitchen.videoSrc = window.NACL_DEFAULT_DATA.kitchen.videoSrc;
        overrides.kitchen.videoMobileSrc = window.NACL_DEFAULT_DATA.kitchen.videoMobileSrc;
      }

      if (overrides.menuBook && typeof overrides.menuBook === "object" && window.NACL_DEFAULT_DATA.menuBook) {
        var defMb = window.NACL_DEFAULT_DATA.menuBook;
        if (!overrides.menuBook.welcomeImage && defMb.welcomeImage) {
          overrides.menuBook.welcomeImage = defMb.welcomeImage;
        }
        if (Array.isArray(overrides.menuBook.chapters) && Array.isArray(defMb.chapters)) {
          overrides.menuBook.chapters.forEach(function (ch, idx) {
            if (ch && !ch.image && defMb.chapters[idx] && defMb.chapters[idx].image) {
              ch.image = defMb.chapters[idx].image;
            }
          });
        }
      }

      overrides.heroDishesVersion = targetVer;
      try {
        localStorage.setItem("nacl_cms_overrides", JSON.stringify(overrides));
      } catch (_) {
        // Ignore storage write errors
      }
    }

    window.NACL_DATA = mergeDeep(window.NACL_DATA, overrides);
  } catch (err) {
    console.warn("Could not apply saved admin overrides:", err);
  }
})();
