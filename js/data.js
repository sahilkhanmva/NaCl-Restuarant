/* ==========================================================================
   NaCl Restaurant — Burhanpur
   Master Content & Configuration File (js/data.js)
   Edit dishes, prices in ₹, cocktails, offers, hours, address, and contact
   details here without touching any HTML or CSS layout.
   ========================================================================== */

window.NACL_DATA = {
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
      name: "Smoked Dal NaCl",
      titleTop: "SMOKED DAL",
      titleHighlight: "NACL",
      category: "Signature Mains",
      diet: "veg",
      price: 425,
      shortDesc: "24-hour slow-simmered black urad lentils finished with burnt garlic ghee, Malwa chillies, and crisp shallots.",
      notes: "House classic · Slow-cooked over charcoal embers",
      ingredients: ["24h Black Urad", "Burnt Garlic Ghee", "Malwa Red Chilli", "Crisp Shallots", "Charcoal Dhungar"],
      spiceSprites: [
        { type: "chilli", label: "Malwa Chilli" },
        { type: "garlic", label: "Burnt Garlic" },
        { type: "anise", label: "Star Anise" },
        { type: "lime", label: "Fresh Lime" },
        { type: "pepper", label: "Black Pepper" },
        { type: "leaf", label: "Curry Leaf" }
      ],
      placeholderColor: "#7A1C24",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-02",
      number: "02",
      name: "Burhanpuri Galouti Sliders",
      titleTop: "BURHANPURI",
      titleHighlight: "GALOUTI SLIDERS",
      category: "Small Plates",
      diet: "non-veg",
      price: 545,
      shortDesc: "Melt-in-mouth smoked lamb patties on warm saffron brioche buns with pickled onions and mint-coriander relish.",
      notes: "4 sliders · Hand-ground spices",
      ingredients: ["Smoked Lamb", "Saffron Brioche", "32-Spice Masala", "Pickled Shallots", "Mint Relish"],
      spiceSprites: [
        { type: "anise", label: "Star Anise" },
        { type: "saffron", label: "Saffron" },
        { type: "chilli", label: "Red Chilli" },
        { type: "garlic", label: "Garlic" },
        { type: "cardamom", label: "Cardamom" },
        { type: "lime", label: "Lime Wedge" }
      ],
      placeholderColor: "#8C2D19",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-03",
      number: "03",
      name: "Charred Paneer Tikka",
      titleTop: "CHARRED PANEER",
      titleHighlight: "TIKKA",
      category: "From the Grill",
      diet: "veg",
      price: 465,
      shortDesc: "Fresh Malwa cottage cheese marinated in roasted cumin, hung curd, and Kashmiri chilli, blistered over live coals.",
      notes: "Served with smoked tomato-cashew dip",
      ingredients: ["Malwa Paneer", "Roasted Cumin", "Hung Curd", "Kashmiri Chilli", "Cashew Dip"],
      spiceSprites: [
        { type: "chilli", label: "Kashmiri Chilli" },
        { type: "lime", label: "Charred Lime" },
        { type: "garlic", label: "Roasted Garlic" },
        { type: "leaf", label: "Mint Leaf" },
        { type: "cardamom", label: "Cardamom" },
        { type: "pepper", label: "Peppercorn" }
      ],
      placeholderColor: "#A64B17",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-04",
      number: "04",
      name: "Pepper Butter Prawns",
      titleTop: "PEPPER BUTTER",
      titleHighlight: "PRAWNS",
      category: "Coastal & Grill",
      diet: "non-veg",
      price: 795,
      shortDesc: "Wild tiger prawns tossed at high heat with cracked Tellicherry black pepper, curry leaf butter, and garlic crisps.",
      notes: "6 jumbo prawns · High-flame wok finish",
      ingredients: ["Tiger Prawns", "Tellicherry Pepper", "Curry Leaf Butter", "Roasted Garlic", "Charred Lemon"],
      spiceSprites: [
        { type: "pepper", label: "Tellicherry Pepper" },
        { type: "chilli", label: "Dried Chilli" },
        { type: "garlic", label: "Garlic Crisp" },
        { type: "lime", label: "Fresh Lime" },
        { type: "leaf", label: "Curry Leaf" },
        { type: "anise", label: "Star Anise" }
      ],
      placeholderColor: "#6B2418",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-05",
      number: "05",
      name: "Truffle Malai Broccoli",
      titleTop: "TRUFFLE MALAI",
      titleHighlight: "BROCCOLI",
      category: "Small Plates",
      diet: "veg",
      price: 395,
      shortDesc: "Tandoor-roasted broccoli florets glazed in cream cheese, toasted almond slivers, white pepper, and truffle oil.",
      notes: "Lightly charred · Crisp & creamy",
      ingredients: ["Charred Broccoli", "Cream Cheese", "Toasted Almonds", "White Pepper", "Truffle Oil"],
      spiceSprites: [
        { type: "garlic", label: "Garlic" },
        { type: "pepper", label: "White Pepper" },
        { type: "cardamom", label: "Cardamom" },
        { type: "lime", label: "Zesty Lime" },
        { type: "leaf", label: "Herb Leaf" },
        { type: "chilli", label: "Chilli Flake" }
      ],
      placeholderColor: "#3D4F2F",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-06",
      number: "06",
      name: "Tapti River Fish Fry",
      titleTop: "TAPTI RIVER",
      titleHighlight: "FISH FRY",
      category: "Regional Special",
      diet: "non-veg",
      price: 645,
      shortDesc: "Crisp semolina-crusted freshwater fillet marinated in turmeric, ajwain, ginger, and tangy kokum zest.",
      notes: "Inspired by the Tapti riverfront kitchens",
      ingredients: ["River Fillet", "Kokum Zest", "Roasted Ajwain", "Turmeric Ginger", "Semolina Crust"],
      spiceSprites: [
        { type: "lime", label: "Lime & Kokum" },
        { type: "chilli", label: "Red Chilli" },
        { type: "garlic", label: "Garlic" },
        { type: "leaf", label: "Curry Leaf" },
        { type: "pepper", label: "Black Pepper" },
        { type: "anise", label: "Star Anise" }
      ],
      placeholderColor: "#8E3B1E",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-07",
      number: "07",
      name: "Garlic Naan & Burrata",
      titleTop: "GARLIC NAAN",
      titleHighlight: "& BURRATA",
      category: "Breads & Share",
      diet: "veg",
      price: 495,
      shortDesc: "Wood-fired sourdough flatbread layered with creamy burrata, confit cherry tomatoes, and crushed roasted garlic.",
      notes: "Built for sharing at the centre of the table",
      ingredients: ["Sourdough Naan", "Creamy Burrata", "Confit Tomatoes", "Roasted Garlic", "Sweet Basil Oil"],
      spiceSprites: [
        { type: "garlic", label: "Roasted Garlic" },
        { type: "leaf", label: "Sweet Basil" },
        { type: "chilli", label: "Chilli Oil" },
        { type: "pepper", label: "Cracked Pepper" },
        { type: "lime", label: "Citrus Zest" },
        { type: "anise", label: "Warm Spice" }
      ],
      placeholderColor: "#9A5B25",
      imageThumb: "",
      image: ""
    },
    {
      id: "dish-08",
      number: "08",
      name: "Saffron Mawa Tres Leches",
      titleTop: "SAFFRON MAWA",
      titleHighlight: "TRES LECHES",
      category: "Something Sweet",
      diet: "veg",
      price: 365,
      shortDesc: "Warm cardamom milk sponge soaked in three creams with Burhanpur mawa crumble, saffron strands, and pistachios.",
      notes: "Prepared fresh every evening",
      ingredients: ["Burhanpur Mawa", "Kashmiri Saffron", "Green Cardamom", "Three-Milk Cream", "Pistachio Dust"],
      spiceSprites: [
        { type: "saffron", label: "Saffron" },
        { type: "cardamom", label: "Cardamom" },
        { type: "anise", label: "Star Anise" },
        { type: "leaf", label: "Mint Sprig" },
        { type: "lime", label: "Citrus Zest" },
        { type: "pepper", label: "Sweet Spice" }
      ],
      placeholderColor: "#B37A1E",
      imageThumb: "",
      image: ""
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
        id: "dish-02",
        tab: "to-start",
        name: "Burhanpuri Galouti Sliders",
        diet: "non-veg",
        price: 545,
        shortDesc: "Melt-in-mouth smoked lamb patties on warm saffron brioche with pickled onions and mint relish.",
        placeholderColor: "#8C2D19",
        image: ""
      },
      {
        id: "dish-05",
        tab: "to-start",
        name: "Truffle Malai Broccoli",
        diet: "veg",
        price: 395,
        shortDesc: "Tandoor-roasted broccoli florets glazed in cream cheese, toasted almond slivers, and white pepper.",
        placeholderColor: "#3D4F2F",
        image: ""
      },
      {
        id: "po-lotus",
        tab: "to-start",
        name: "Crispy Lotus Stem Chaat",
        diet: "veg",
        price: 365,
        shortDesc: "Crackling lotus root tossed with tamarind glaze, crushed pomegranate, roasted cumin, and sev.",
        placeholderColor: "#9A3420",
        image: ""
      },
      {
        id: "dish-06",
        tab: "to-start",
        name: "Tapti River Fish Fry",
        diet: "non-veg",
        price: 645,
        shortDesc: "Semolina-crusted freshwater fillet marinated in turmeric, ajwain, ginger, and kokum zest.",
        placeholderColor: "#8E3B1E",
        image: ""
      },
      {
        id: "dish-04",
        tab: "from-the-wok",
        name: "Pepper Butter Prawns",
        diet: "non-veg",
        price: 795,
        shortDesc: "Wild tiger prawns tossed at full flame with Tellicherry black pepper, curry leaf butter, and garlic crisps.",
        placeholderColor: "#6B2418",
        image: ""
      },
      {
        id: "dish-01",
        tab: "from-the-wok",
        name: "Smoked Dal NaCl",
        diet: "veg",
        price: 425,
        shortDesc: "24-hour slow-simmered black urad lentils finished with burnt garlic ghee and crisp shallots.",
        placeholderColor: "#7A1C24",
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
        name: "Charred Paneer Tikka",
        diet: "veg",
        price: 465,
        shortDesc: "Malwa cottage cheese marinated in roasted cumin and hung curd, blistered over charcoal embers.",
        placeholderColor: "#A64B17",
        image: ""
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
        id: "dish-07",
        tab: "from-the-roast",
        name: "Garlic Naan & Burrata",
        diet: "veg",
        price: 495,
        shortDesc: "Wood-fired sourdough flatbread topped with creamy burrata, confit tomatoes, and sweet basil oil.",
        placeholderColor: "#9A5B25",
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
        id: "dish-08",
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
    videoSrc: "",
    videoMobileSrc: "",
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
    welcomeImage: "",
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
        image: "",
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
        image: "",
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
        image: "",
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
        image: "",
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
        image: "",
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
