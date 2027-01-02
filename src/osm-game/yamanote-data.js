/**
 * Real JR Yamanote Line OpenStreetMap Survey Data
 * Contains real GPS coordinates (WGS84 [lng, lat]) for all 30 stations,
 * along with station stores, cargo items, delivery bounties, and tile event types.
 */

export const TILE_TYPES = Object.freeze({
  STATION: "station",
  BUFF: "buff",
  DEBUFF: "debuff",
  EVENT: "event"
});

export const YAMANOTE_STATIONS = [
  {
    index: 0,
    name: "東京",
    romaji: "Tokyo",
    code: "JY01",
    lngLat: [139.7671, 35.6812],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Central Terminal of Japan & Marunouchi Brick Hub",
    store: {
      name: "Tokyo Station Gransta Ekiben Hall",
      icon: "🍱",
      cargo: {
        id: "tokyo_ekiben",
        name: "Imperial Wagyu Deluxe Ekiben",
        cost: 2600,
        baseValue: 13000,
        icon: "🍱",
        description: "Gourmet bento celebrating traditional Japanese regional flavours."
      }
    }
  },
  {
    index: 1,
    name: "神田",
    romaji: "Kanda",
    code: "JY02",
    lngLat: [139.7709, 35.6917],
    type: TILE_TYPES.DEBUFF,
    color: "#ef4444",
    tagline: "Old Bookstore Quarter & Viaduct Curves",
    event: {
      id: "debuff_kanda",
      title: "Flange Squeal Deceleration",
      icon: "⚠️",
      effect: "move_back_1",
      value: 1,
      description: "Sharp viaduct radius forces cautious operation. Move back 1 station."
    }
  },
  {
    index: 2,
    name: "秋葉原",
    romaji: "Akihabara",
    code: "JY03",
    lngLat: [139.7731, 35.6983],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Electric Town & Electronics Capital",
    store: {
      name: "Akiba Radio Kaikan High-Tech",
      icon: "⚡",
      cargo: {
        id: "akiba_gpu",
        name: "Quantum Microcircuits & AI GPUs",
        cost: 4500,
        baseValue: 18000,
        icon: "⚡",
        description: "Cutting-edge Silicon components in extreme demand in Shinjuku & Shibuya."
      }
    }
  },
  {
    index: 3,
    name: "御徒町",
    romaji: "Okachimachi",
    code: "JY04",
    lngLat: [139.7747, 35.7075],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Jewelry Market & Ameyoko South",
    event: {
      id: "buff_okachimachi",
      title: "Jewelry Quarter Clearance",
      icon: "💎",
      effect: "cash_bonus",
      value: 2500,
      description: "Fast track turnover through the market. Collect +¥2,500 bonus fare."
    }
  },
  {
    index: 4,
    name: "上野",
    romaji: "Ueno",
    code: "JY05",
    lngLat: [139.7772, 35.7141],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Museums, Ueno Zoo & Park Promenade",
    store: {
      name: "Ueno Zoo & Ameyoko Bazaar",
      icon: "🐼",
      cargo: {
        id: "ueno_panda",
        name: "Giant Panda Souvenirs & Sweets",
        cost: 1800,
        baseValue: 10500,
        icon: "🐼",
        description: "Adorable souvenir merchandise beloved by commuters across Tokyo."
      }
    }
  },
  {
    index: 5,
    name: "鶯谷",
    romaji: "Uguisudani",
    code: "JY06",
    lngLat: [139.7788, 35.7215],
    type: TILE_TYPES.EVENT,
    color: "#f59e0b",
    tagline: "Bush Warbler Valley & Historic Shrines",
    event: {
      id: "event_uguisudani",
      title: "Morning Bell Chime",
      icon: "🔔",
      effect: "mystery_card",
      description: "Peaceful morning bells echo. Draw a Tokyo Chance Card."
    }
  },
  {
    index: 6,
    name: "日暮里",
    romaji: "Nippori",
    code: "JY07",
    lngLat: [139.7710, 35.7278],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Fabric Town & Yanaka Old Town",
    store: {
      name: "Nippori Textile Emporium",
      icon: "🧵",
      cargo: {
        id: "nippori_textile",
        name: "Artisan Silk Kimono Fabric Bolt",
        cost: 2200,
        baseValue: 11500,
        icon: "🧵",
        description: "Hand-dyed Edo silk bolt coveted by Shibuya fashion designers."
      }
    }
  },
  {
    index: 7,
    name: "西日暮里",
    romaji: "Nishi-Nippori",
    code: "JY08",
    lngLat: [139.7668, 35.7321],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Chiyoda Subway Transfer",
    event: {
      id: "buff_nishi_nippori",
      title: "Express Connection Pass",
      icon: "⚡",
      effect: "move_extra_1",
      value: 1,
      description: "Flawless underground transfer! Roll +1 extra space next turn."
    }
  },
  {
    index: 8,
    name: "田端",
    romaji: "Tabata",
    code: "JY09",
    lngLat: [139.7608, 35.7381],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Shinkansen & Locomotive Rail Yard",
    event: {
      id: "buff_tabata",
      title: "Depot Maintenance Award",
      icon: "🔧",
      effect: "cash_bonus",
      value: 3000,
      description: "Engineers perform tune-up on wheels. Receive +¥3,000 performance award."
    }
  },
  {
    index: 9,
    name: "駒込",
    romaji: "Komagome",
    code: "JY10",
    lngLat: [139.7466, 35.7366],
    type: TILE_TYPES.EVENT,
    color: "#f59e0b",
    tagline: "Rikugien Gardens & Cherry Blossom Birthplace",
    event: {
      id: "event_komagome",
      title: "Somei-Yoshino Sakura Festival",
      icon: "🌸",
      effect: "mystery_card",
      description: "Spring festival travelers flock aboard! Draw a Tokyo Chance Card."
    }
  },
  {
    index: 10,
    name: "巣鴨",
    romaji: "Sugamo",
    code: "JY11",
    lngLat: [139.7396, 35.7335],
    type: TILE_TYPES.DEBUFF,
    color: "#ef4444",
    tagline: "Jizo Shrine & Grandma's Harajuku",
    event: {
      id: "debuff_sugamo",
      title: "Safety Promenade Caution",
      icon: "🐢",
      effect: "speed_half",
      value: 1,
      description: "Elderly festival crowds on crossing. Next dice roll capped at 3."
    }
  },
  {
    index: 11,
    name: "大塚",
    romaji: "Otsuka",
    code: "JY12",
    lngLat: [139.7282, 35.7314],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Tokyo Sakura Tramway Interchange",
    event: {
      id: "buff_otsuka",
      title: "Tramway Express Surge",
      icon: "🚋",
      effect: "move_extra_2",
      value: 2,
      description: "Smooth tramway connection! Surge forward +2 extra stations."
    }
  },
  {
    index: 12,
    name: "池袋",
    romaji: "Ikebukuro",
    code: "JY13",
    lngLat: [139.7109, 35.7295],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Sunshine 60 & Otome Road",
    store: {
      name: "Sunshine City & Manga Megastore",
      icon: "🎨",
      cargo: {
        id: "ikebukuro_manga",
        name: "Limited Edition Manga & Anime Box",
        cost: 2800,
        baseValue: 13500,
        icon: "🎨",
        description: "Rare illustrated volumes sought by collectors in Shibuya & Akihabara."
      }
    }
  },
  {
    index: 13,
    name: "目白",
    romaji: "Mejiro",
    code: "JY14",
    lngLat: [139.7067, 35.7212],
    type: TILE_TYPES.EVENT,
    color: "#f59e0b",
    tagline: "Quiet Academic Neighborhood",
    event: {
      id: "event_mejiro",
      title: "Transit Society Research Grant",
      icon: "📜",
      effect: "mystery_card",
      description: "Gakushuin researchers award an innovation dividend. Draw a Chance Card."
    }
  },
  {
    index: 14,
    name: "高田馬場",
    romaji: "Takadanobaba",
    code: "JY15",
    lngLat: [139.7038, 35.7123],
    type: TILE_TYPES.DEBUFF,
    color: "#ef4444",
    tagline: "Astro Boy & Student Hub",
    event: {
      id: "debuff_baba",
      title: "University Rush Delay",
      icon: "⏳",
      effect: "lose_turn",
      value: 1,
      description: "Massive student rush packs stairwells. Lose 1 turn for platform clearance."
    }
  },
  {
    index: 15,
    name: "新大久保",
    romaji: "Shin-Okubo",
    code: "JY16",
    lngLat: [139.7002, 35.7013],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "K-Town Streetfood Promenade",
    event: {
      id: "buff_shin_okubo",
      title: "Streetfood Snack Surge",
      icon: "🍱",
      effect: "cash_bonus",
      value: 2000,
      description: "Hungry shoppers buy snacks! Receive +¥2,000 passenger revenue."
    }
  },
  {
    index: 16,
    name: "新宿",
    romaji: "Shinjuku",
    code: "JY17",
    lngLat: [139.7005, 35.6896],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "World's Busiest Station & Skyscraper Core",
    store: {
      name: "Shinjuku Lumine & Neon Technology",
      icon: "🏙️",
      cargo: {
        id: "shinjuku_neon",
        name: "Commercial Micro-LED Display Tower",
        cost: 3200,
        baseValue: 14000,
        icon: "🏙️",
        description: "High-luminance display panels crafted for Kabukicho neon facades."
      }
    }
  },
  {
    index: 17,
    name: "代々木",
    romaji: "Yoyogi",
    code: "JY18",
    lngLat: [139.7020, 35.6830],
    type: TILE_TYPES.DEBUFF,
    color: "#ef4444",
    tagline: "Chuo/Sobu Interlocking Crossing",
    event: {
      id: "debuff_yoyogi",
      title: "Switching Interlocking Caution",
      icon: "🟡",
      effect: "move_back_1",
      value: 1,
      description: "Chuo Line crossover train priority. Shunt back 1 station."
    }
  },
  {
    index: 18,
    name: "原宿",
    romaji: "Harajuku",
    code: "JY19",
    lngLat: [139.7022, 35.6702],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Takeshita Street & Meiji Shrine Woods",
    event: {
      id: "buff_harajuku",
      title: "Fashion Wave Green Wave",
      icon: "⚡",
      effect: "move_extra_1",
      value: 1,
      description: "Takeshita trendsetters clear the gates! Advance +1 extra station next roll."
    }
  },
  {
    index: 19,
    name: "渋谷",
    romaji: "Shibuya",
    code: "JY20",
    lngLat: [139.7016, 35.6580],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Scramble Crossing & Youth Fashion Capital",
    store: {
      name: "SHIBUYA 109 Flagship Store",
      icon: "👗",
      cargo: {
        id: "shibuya_fashion",
        name: "Trendy Shibuya/Harajuku Fashion Kit",
        cost: 2500,
        baseValue: 12000,
        icon: "👗",
        description: "Iconic Tokyo streetwear and accessories coveted across the city."
      }
    }
  },
  {
    index: 20,
    name: "恵比寿",
    romaji: "Ebisu",
    code: "JY21",
    lngLat: [139.7101, 35.6467],
    type: TILE_TYPES.EVENT,
    color: "#f59e0b",
    tagline: "Yebisu Garden Place & Gourmet Yokocho",
    event: {
      id: "event_ebisu",
      title: "Yebisu Beer Melody Chime",
      icon: "🍺",
      effect: "mystery_card",
      description: "Cheerful brass departure chime sounds! Draw a Tokyo Chance Card."
    }
  },
  {
    index: 21,
    name: "目黒",
    romaji: "Meguro",
    code: "JY22",
    lngLat: [139.7158, 35.6339],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Meguro River & Sanma Festival",
    event: {
      id: "buff_meguro",
      title: "Meguro River Tailwind",
      icon: "🌊",
      effect: "move_extra_1",
      value: 1,
      description: "Pleasant river breeze down the valley. Advance +1 extra station."
    }
  },
  {
    index: 22,
    name: "五反田",
    romaji: "Gotanda",
    code: "JY23",
    lngLat: [139.7235, 35.6264],
    type: TILE_TYPES.DEBUFF,
    color: "#ef4444",
    tagline: "Valley Slope Viaduct Curves",
    event: {
      id: "debuff_gotanda",
      title: "Grade Resistance Brake Check",
      icon: "⚠️",
      effect: "move_back_1",
      value: 1,
      description: "Steep climb out of Meguro valley. Move back 1 station to re-accelerate."
    }
  },
  {
    index: 23,
    name: "大崎",
    romaji: "Osaki",
    code: "JY24",
    lngLat: [139.7285, 35.6197],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Rolling Stock Yard & Rinkai Line Gateway",
    event: {
      id: "buff_osaki",
      title: "Depot Priority Clearance",
      icon: "🚀",
      effect: "move_extra_2",
      value: 2,
      description: "Main yard controllers give you priority green! Advance +2 extra stations."
    }
  },
  {
    index: 24,
    name: "品川",
    romaji: "Shinagawa",
    code: "JY25",
    lngLat: [139.7387, 35.6284],
    type: TILE_TYPES.STATION,
    color: "#00965e",
    tagline: "Tokaido Shinkansen & Coastal Gateway",
    store: {
      name: "Shinagawa Coastal Market",
      icon: "🐟",
      cargo: {
        id: "shinagawa_tuna",
        name: "Toyosu Premium Bluefin Tuna Box",
        cost: 3800,
        baseValue: 16500,
        icon: "🐟",
        description: "Freshly iced sashimi-grade tuna for luxury dining hubs."
      }
    }
  },
  {
    index: 25,
    name: "高輪ゲートウェイ",
    romaji: "Takanawa Gateway",
    code: "JY26",
    lngLat: [139.7405, 35.6360],
    type: TILE_TYPES.EVENT,
    color: "#f59e0b",
    tagline: "Kengo Kuma Origami Glass Terminal",
    event: {
      id: "event_takanawa",
      title: "Autonomous AI Station Award",
      icon: "🤖",
      effect: "mystery_card",
      description: "Robot attendants test an autonomous delivery pass! Draw a Chance Card."
    }
  },
  {
    index: 26,
    name: "田町",
    romaji: "Tamachi",
    code: "JY27",
    lngLat: [139.7476, 35.6457],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Keio University & Waterfront Canal",
    event: {
      id: "buff_tamachi",
      title: "Canal Route Fare Dividend",
      icon: "💴",
      effect: "cash_bonus",
      value: 2000,
      description: "Corporate commuters board en masse! Collect +¥2,000 fare bonus."
    }
  },
  {
    index: 27,
    name: "浜松町",
    romaji: "Hamamatsucho",
    code: "JY28",
    lngLat: [139.7571, 35.6556],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Tokyo Tower & Haneda Monorail Hub",
    event: {
      id: "buff_hamamatsucho",
      title: "Airport Monorail Link Surge",
      icon: "🚝",
      effect: "move_extra_1",
      value: 1,
      description: "Direct Haneda travelers board smoothly. Roll +1 extra space next turn."
    }
  },
  {
    index: 28,
    name: "新橋",
    romaji: "Shimbashi",
    code: "JY29",
    lngLat: [139.7583, 35.6655],
    type: TILE_TYPES.BUFF,
    color: "#38bdf8",
    tagline: "Birthplace of Japanese Railways & Salaryman Town",
    event: {
      id: "buff_shimbashi",
      title: "Pioneer Steam Speed Run",
      icon: "🚀",
      effect: "move_extra_2",
      value: 2,
      description: "Historic green corridor clear signal! Surge forward +2 extra stations."
    }
  },
  {
    index: 29,
    name: "有楽町",
    romaji: "Yurakucho",
    code: "JY30",
    lngLat: [139.7629, 35.6751],
    type: TILE_TYPES.DEBUFF,
    color: "#ef4444",
    tagline: "Ginza Gateway & Red Brick Viaduct",
    event: {
      id: "debuff_yurakucho",
      title: "Ginza Shopper Congestion",
      icon: "🛍️",
      effect: "lose_turn",
      value: 1,
      description: "Weekend pedestrian paradise crowds station entrances. Lose 1 turn."
    }
  }
];

export const MYSTERY_CARDS = [
  {
    id: "card_green_signal",
    title: "ATS High-Speed Green Wave",
    icon: "🟢",
    text: "Clear signal aspects all the way through! Advance +3 stations immediately.",
    effect: "move",
    value: 3
  },
  {
    id: "card_tourist_boom",
    title: "Tokyo Marathon Spectator Boom",
    icon: "💴",
    text: "Throngs of spectators ride the Yamanote loop! Receive a +¥4,000 bonus.",
    effect: "cash",
    value: 4000
  },
  {
    id: "card_suica_rebate",
    title: "Transit IC Card Points Rebate",
    icon: "💳",
    text: "Regional smartcard loyalty bonus deposited! Receive +¥2,500.",
    effect: "cash",
    value: 2500
  },
  {
    id: "card_autumn_weather",
    title: "Crystal Clear Tokyo Sky",
    icon: "☀️",
    text: "Optimal rail adhesion and crisp visibility! Roll +1 extra space next turn.",
    effect: "move_extra_1",
    value: 1
  },
  {
    id: "card_typhoon_caution",
    title: "Tokyo Bay Coastal Gale Alert",
    icon: "💨",
    text: "Anemometers detect heavy gusts near Shinagawa. Shunt back 1 station to wait it out.",
    effect: "move_back",
    value: 1
  }
];

export const INITIAL_MISSIONS = [
  {
    id: "mission_1",
    title: "Shibuya Fashion to Akihabara",
    cargoId: "shibuya_fashion",
    originIndex: 19, // Shibuya
    targetIndex: 2,  // Akihabara
    rewardYen: 14500,
    rewardPoints: 1200,
    icon: "👗",
    description: "Deliver Shibuya trend kits to Akiba pop idol agencies!"
  },
  {
    id: "mission_2",
    title: "Quantum GPUs to Shinjuku R&D",
    cargoId: "akiba_gpu",
    originIndex: 2,  // Akihabara
    targetIndex: 16, // Shinjuku
    rewardYen: 19500,
    rewardPoints: 1600,
    icon: "⚡",
    description: "Transport microchips from Akihabara to Shinjuku AI laboratories!"
  },
  {
    id: "mission_3",
    title: "Tokyo Wagyu Ekiben to Shinagawa",
    cargoId: "tokyo_ekiben",
    originIndex: 0,  // Tokyo
    targetIndex: 24, // Shinagawa
    rewardYen: 13500,
    rewardPoints: 1100,
    icon: "🍱",
    description: "Cater Tokyo Station Wagyu bento for the Shinagawa Shinkansen express!"
  },
  {
    id: "mission_4",
    title: "Ueno Panda Toys to Shibuya Store",
    cargoId: "ueno_panda",
    originIndex: 4,  // Ueno
    targetIndex: 19, // Shibuya
    rewardYen: 12500,
    rewardPoints: 1000,
    icon: "🐼",
    description: "Stock the Shibuya Scramble souvenir boutique with Ueno plushies!"
  },
  {
    id: "mission_5",
    title: "Fresh Bluefin Tuna to Shinjuku Dining",
    cargoId: "shinagawa_tuna",
    originIndex: 24, // Shinagawa
    targetIndex: 16, // Shinjuku
    rewardYen: 18000,
    rewardPoints: 1500,
    icon: "🐟",
    description: "Rush delivery of Shinagawa bluefin sashimi for Shinjuku luxury restaurants!"
  },
  {
    id: "mission_6",
    title: "Nippori Edo Silk to Tokyo Station",
    cargoId: "nippori_textile",
    originIndex: 6,  // Nippori
    targetIndex: 0,  // Tokyo
    rewardYen: 14000,
    rewardPoints: 1150,
    icon: "🧵",
    description: "Deliver artisan Edo kimono silk bolts to the Marunouchi department store!"
  },
  {
    id: "mission_7",
    title: "Ikebukuro Manga Box to Shibuya Pop Boutique",
    cargoId: "ikebukuro_manga",
    originIndex: 12, // Ikebukuro
    targetIndex: 19, // Shibuya
    rewardYen: 15500,
    rewardPoints: 1300,
    icon: "🎨",
    description: "Deliver limited edition manga volumes from Sunshine City to Shibuya collectors!"
  },
  {
    id: "mission_8",
    title: "Shinjuku Luxury Vouchers to Ginza Marunouchi",
    cargoId: "shinjuku_dept",
    originIndex: 16, // Shinjuku
    targetIndex: 0,  // Tokyo
    rewardYen: 17500,
    rewardPoints: 1450,
    icon: "💎",
    description: "Express courier of premium department store vouchers to Tokyo Station central concierge!"
  },
  {
    id: "mission_9",
    title: "Akiba AI GPU to Ikebukuro Tech Hub",
    cargoId: "akiba_gpu",
    originIndex: 2,  // Akihabara
    targetIndex: 12, // Ikebukuro
    rewardYen: 16000,
    rewardPoints: 1350,
    icon: "⚡",
    description: "Expedite computing units to Ikebukuro animation render studios!"
  },
  {
    id: "mission_10",
    title: "Shinagawa Bluefin Tuna to Tokyo Gransta",
    cargoId: "shinagawa_tuna",
    originIndex: 24, // Shinagawa
    targetIndex: 0,  // Tokyo
    rewardYen: 15000,
    rewardPoints: 1250,
    icon: "🐟",
    description: "Deliver premium sashimi to Tokyo Station VIP dining suites!"
  }
];

export const DEFAULT_PLAYERS = [
  {
    id: 0,
    name: "Player 1",
    shortName: "P1",
    themeColor: "#10b981",
    liveryColor: 0x00965e,
    trackOffset: -1.8,
    startStationIndex: 0, // Tokyo JY01
    icon: "🟢"
  },
  {
    id: 1,
    name: "Player 2",
    shortName: "P2",
    themeColor: "#f97316",
    liveryColor: 0xf15a24,
    trackOffset: 1.8,
    startStationIndex: 0, // Tokyo JY01 on parallel track
    icon: "🟠"
  }
];

export const TRAIN_LIVERIES = [
  {
    id: "yamanote",
    name: "Emerald Loop Line",
    japanese: "山手グリーン (E235系)",
    color: "#00965e",
    accent: "#ffffff",
    description: "Tokyo's iconic ring line, operating every 2 to 3 minutes."
  },
  {
    id: "chuo",
    name: "Sunset Rapid Line",
    japanese: "中央オレンジ (E233系)",
    color: "#f15a24",
    accent: "#ffffff",
    description: "The high-speed commuter express cutting east-west across Tokyo."
  },
  {
    id: "keihin",
    name: "Skyline Coastal Line",
    japanese: "京浜スカイブルー (E233系)",
    color: "#00a4e4",
    accent: "#ffffff",
    description: "Coastal line linking Tokyo and Shinagawa toward Yokohama."
  },
  {
    id: "series2026",
    name: "Series 2026 Rose White",
    japanese: "2026系 ローズホワイト",
    color: "#da0442",
    accent: "#f8fafc",
    description: "Next-generation aerodynamic Tokyo express with high-speed pantograph."
  }
];
