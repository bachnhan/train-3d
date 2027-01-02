/**
 * 20-Station Tokyo Railway Circuit Registry
 * Defines station metadata, store items, delivery missions, and tile events.
 */

export const TILE_TYPES = Object.freeze({
  STATION: "station",
  BUFF: "buff",
  DEBUFF: "debuff",
  EVENT: "event"
});

export const STATIONS = [
  {
    index: 0,
    name: "渋谷",
    romaji: "Shibuya",
    code: "JY20",
    type: TILE_TYPES.STATION,
    position: [-72, 10.8, -510],
    color: "#00965e",
    tagline: "Fashion & Youth Culture Hub",
    store: {
      name: "SHIBUYA 109 Trend Shop",
      icon: "👗",
      cargo: {
        id: "shibuya_fashion",
        name: "Trendy Harajuku/Shibuya Fashion Kit",
        cost: 2500,
        baseValue: 12000,
        icon: "👗",
        description: "Designer streetwear and iconic youth fashion accessories."
      }
    }
  },
  {
    index: 1,
    name: "原宿",
    romaji: "Harajuku",
    code: "JY19",
    type: TILE_TYPES.BUFF,
    position: [-60, 10.5, -600],
    color: "#3b82f6",
    tagline: "Takeshita Street Express",
    event: {
      id: "buff_harajuku_surge",
      title: "Fashion Wave Boost!",
      icon: "⚡",
      effect: "move_extra_1",
      value: 1,
      description: "Fashion influencers clear the platform! Roll +1 extra space next turn."
    }
  },
  {
    index: 2,
    name: "代々木",
    romaji: "Yoyogi",
    code: "JY18",
    type: TILE_TYPES.DEBUFF,
    position: [10, 10.2, -650],
    color: "#ef4444",
    tagline: "Signal Interlocking Junction",
    event: {
      id: "debuff_yoyogi_signal",
      title: "Caution Aspect Signal",
      icon: "🟡",
      effect: "move_back_1",
      value: 1,
      description: "Chuo Line crossover interference. Shunt back 1 station to clear the block."
    }
  },
  {
    index: 3,
    name: "新宿",
    romaji: "Shinjuku",
    code: "JY17",
    type: TILE_TYPES.STATION,
    position: [140, 9.8, -640],
    color: "#00965e",
    tagline: "World's Busiest Transit Metropolis",
    store: {
      name: "Shinjuku Lumine & Neon Tech",
      icon: "🏙️",
      cargo: {
        id: "shinjuku_neon",
        name: "High-Tech Neon Display Panels",
        cost: 3200,
        baseValue: 14000,
        icon: "🏙️",
        description: "Commercial micro-LED displays crafted for Kabukicho neon towers."
      }
    }
  },
  {
    index: 4,
    name: "新大久保",
    romaji: "Shin-Okubo",
    code: "JY16",
    type: TILE_TYPES.EVENT,
    position: [240, 9.5, -570],
    color: "#f59e0b",
    tagline: "K-Town Streetfood Promenade",
    event: {
      id: "event_shin_okubo_market",
      title: "K-Street Market Draw",
      icon: "🍱",
      effect: "mystery_card",
      description: "Delighted commuters enjoy streetfood stalls! Chance card drawn."
    }
  },
  {
    index: 5,
    name: "高田馬場",
    romaji: "Takadanobaba",
    code: "JY15",
    type: TILE_TYPES.DEBUFF,
    position: [290, 8.8, -460],
    color: "#ef4444",
    tagline: "Student Rush Hour Congestion",
    event: {
      id: "debuff_baba_rush",
      title: "University Rush Delay",
      icon: "⏳",
      effect: "lose_turn",
      value: 1,
      description: "Massive student rush crowds the stairwells! Lose 1 turn for platform clearance."
    }
  },
  {
    index: 6,
    name: "目白",
    romaji: "Mejiro",
    code: "JY14",
    type: TILE_TYPES.EVENT,
    position: [310, 8.0, -320],
    color: "#f59e0b",
    tagline: "Quiet Academic Sanctuary",
    event: {
      id: "event_mejiro_fortune",
      title: "Gakushuin Railway Fellowship",
      icon: "📜",
      effect: "mystery_card",
      description: "A prestigious transit society awards you a research grant or timetable pass."
    }
  },
  {
    index: 7,
    name: "池袋",
    romaji: "Ikebukuro",
    code: "JY13",
    type: TILE_TYPES.STATION,
    position: [315, 7.2, -160],
    color: "#00965e",
    tagline: "Otome Road & Megastore Gateway",
    store: {
      name: "Animate Flagship & Sunshine Goods",
      icon: "🎨",
      cargo: {
        id: "ikebukuro_anime",
        name: "Collector Edition Anime Merchandise",
        cost: 2800,
        baseValue: 13500,
        icon: "🎨",
        description: "Rare illustrated artbooks and limited figures sought after in Akihabara."
      }
    }
  },
  {
    index: 8,
    name: "大塚",
    romaji: "Otsuka",
    code: "JY12",
    type: TILE_TYPES.BUFF,
    position: [305, 6.4, 20],
    color: "#3b82f6",
    tagline: "Toden Arakawa Tram Interchange",
    event: {
      id: "buff_otsuka_tram",
      title: "Smooth Tram Connection",
      icon: "🚋",
      effect: "move_extra_2",
      value: 2,
      description: "Perfect multi-modal transfer! Surge ahead +2 spaces immediately."
    }
  },
  {
    index: 9,
    name: "巣鴨",
    romaji: "Sugamo",
    code: "JY11",
    type: TILE_TYPES.DEBUFF,
    position: [280, 5.8, 180],
    color: "#ef4444",
    tagline: "Grandma's Harajuku & Jizo Market",
    event: {
      id: "debuff_sugamo_pace",
      title: "Slow-Speed Promenade Order",
      icon: "🐢",
      effect: "speed_half",
      value: 1,
      description: "Safety zone in effect near the shrine market. Next roll is capped at 3."
    }
  },
  {
    index: 10,
    name: "駒込",
    romaji: "Komagome",
    code: "JY10",
    type: TILE_TYPES.EVENT,
    position: [240, 5.2, 320],
    color: "#f59e0b",
    tagline: "Rikugien Gardens & Somei-Yoshino",
    event: {
      id: "event_komagome_sakura",
      title: "Cherry Blossom Festival Draw",
      icon: "🌸",
      effect: "mystery_card",
      description: "Spring festival crowds flock to the train! Chance card drawn."
    }
  },
  {
    index: 11,
    name: "田端",
    romaji: "Tabata",
    code: "JY09",
    type: TILE_TYPES.BUFF,
    position: [180, 4.6, 440],
    color: "#3b82f6",
    tagline: "Rail Yards & Shinkansen Depot",
    event: {
      id: "buff_tabata_depot",
      title: "Locomotive Depot Inspection Bonus",
      icon: "🔧",
      effect: "cash_bonus",
      value: 3000,
      description: "Engineers perform preventative maintenance. Gain +¥3,000 performance award."
    }
  },
  {
    index: 12,
    name: "日暮里",
    romaji: "Nippori",
    code: "JY08",
    type: TILE_TYPES.STATION,
    position: [110, 4.0, 550],
    color: "#00965e",
    tagline: "Fabric Town & Skyliner Terminal",
    store: {
      name: "Nippori Textile Emporium",
      icon: "🧵",
      cargo: {
        id: "nippori_textile",
        name: "Artisan Silk & Kimono Fabric Bolt",
        cost: 2200,
        baseValue: 11500,
        icon: "🧵",
        description: "Hand-dyed Edo silk bolt coveted by Ginza and Shibuya fashion boutiques."
      }
    }
  },
  {
    index: 13,
    name: "上野",
    romaji: "Ueno",
    code: "JY05",
    type: TILE_TYPES.STATION,
    position: [20, 3.4, 620],
    color: "#00965e",
    tagline: "Culture, Zoo & Ameyoko Bazaar",
    store: {
      name: "Ueno Zoo & Ameyoko Delights",
      icon: "🐼",
      cargo: {
        id: "ueno_panda",
        name: "Famous Ueno Giant Panda Plush & Sweets",
        cost: 1800,
        baseValue: 10500,
        icon: "🐼",
        description: "Irresistible souvenir merchandise beloved by tourists and stations across Tokyo."
      }
    }
  },
  {
    index: 14,
    name: "秋葉原",
    romaji: "Akihabara",
    code: "JY03",
    type: TILE_TYPES.STATION,
    position: [-80, 3.0, 600],
    color: "#00965e",
    tagline: "Electric Town & Electronics Capital",
    store: {
      name: "Akiba Radio Kaikan High-Tech",
      icon: "⚡",
      cargo: {
        id: "akiba_gpu",
        name: "Next-Gen Quantum GPU & Microcircuits",
        cost: 4500,
        baseValue: 18000,
        icon: "⚡",
        description: "Cutting-edge Silicon components in extreme demand by Shinjuku research labs."
      }
    }
  },
  {
    index: 15,
    name: "神田",
    romaji: "Kanda",
    code: "JY02",
    type: TILE_TYPES.DEBUFF,
    position: [-170, 2.8, 510],
    color: "#ef4444",
    tagline: "Tight Viaduct Curve & Soba Alley",
    event: {
      id: "debuff_kanda_curve",
      title: "Flange Squeal Curve Restrict",
      icon: "⚠️",
      effect: "move_back_1",
      value: 1,
      description: "Severe 300m radius viaduct curve requires deceleration. Move back 1 space."
    }
  },
  {
    index: 16,
    name: "東京",
    romaji: "Tokyo",
    code: "JY01",
    type: TILE_TYPES.STATION,
    position: [-240, 2.6, 380],
    color: "#00965e",
    tagline: "Red Brick Station of Japan",
    store: {
      name: "Tokyo Station Gransta Ekiben Hall",
      icon: "🍱",
      cargo: {
        id: "tokyo_ekiben",
        name: "Imperial Wagyu Deluxe Ekiben",
        cost: 2600,
        baseValue: 13000,
        icon: "🍱",
        description: "World-famous gourmet bento celebrating traditional Japanese regional flavours."
      }
    }
  },
  {
    index: 17,
    name: "新橋",
    romaji: "Shimbashi",
    code: "JY29",
    type: TILE_TYPES.BUFF,
    position: [-270, 2.6, 220],
    color: "#3b82f6",
    tagline: "Birthplace of Japanese Railways",
    event: {
      id: "buff_shimbashi_express",
      title: "Pioneer Steam Speed Run",
      icon: "🚀",
      effect: "move_extra_2",
      value: 2,
      description: "Green wave across the interlocking! Dash forward +2 extra stations."
    }
  },
  {
    index: 18,
    name: "品川",
    romaji: "Shinagawa",
    code: "JY25",
    type: TILE_TYPES.STATION,
    position: [-275, 3.4, 40],
    color: "#00965e",
    tagline: "Coastal Shinkansen & Seafood Haven",
    store: {
      name: "Shinagawa Port Fresh Market",
      icon: "🐟",
      cargo: {
        id: "shinagawa_tuna",
        name: "Tsukiji/Toyosu Premium Bluefin Tuna Box",
        cost: 3800,
        baseValue: 16500,
        icon: "🐟",
        description: "Freshly iced premium sashimi-grade tuna destined for gourmet district dining."
      }
    }
  },
  {
    index: 19,
    name: "恵比寿",
    romaji: "Ebisu",
    code: "JY21",
    type: TILE_TYPES.EVENT,
    position: [-190, 6.8, -260],
    color: "#f59e0b",
    tagline: "Yebisu Beer Garden & Yokocho",
    event: {
      id: "event_ebisu_celebration",
      title: "Yebisu Beer Festival Chime",
      icon: "🍺",
      effect: "mystery_card",
      description: "Cheerful departure melody plays! Draw a lucky Tokyo commuter bonus card."
    }
  }
];

export const MYSTERY_CARDS = [
  {
    id: "card_express_clearance",
    title: "Special Green Signal Pass",
    icon: "🟢",
    text: "ATS computer grants non-stop clear signals. Advance +3 stations immediately!",
    effect: "move",
    value: 3
  },
  {
    id: "card_tourist_boom",
    title: "Golden Week Tourist Surge",
    icon: "💴",
    text: "Tourists pack the platforms! All active cargo payouts increased by +¥3,000.",
    effect: "cargo_boost",
    value: 3000
  },
  {
    id: "card_fare_dividend",
    title: "Suica Commuter Pass Bonus",
    icon: "💳",
    text: "Smartcard contactless dividends credited to your account. Receive +¥2,500!",
    effect: "cash",
    value: 2500
  },
  {
    id: "card_weather_clear",
    title: "Crisp Autumn Tokyo Sky",
    icon: "☀️",
    text: "Optimal rail friction and flawless visibility! Roll with advantage (+1) next turn.",
    effect: "move_extra_1",
    value: 1
  },
  {
    id: "card_typhoon_warning",
    title: "Coastal Sea Breeze Alert",
    icon: "💨",
    text: "Wind sensors trigger a caution limit. Move back 1 station to wait out the gust.",
    effect: "move_back",
    value: 1
  }
];

export const INITIAL_MISSIONS = [
  {
    id: "mission_1",
    title: "Fashion to Akihabara",
    cargoId: "shibuya_fashion",
    originIndex: 0, // Shibuya
    targetIndex: 14, // Akihabara
    rewardYen: 14000,
    rewardPoints: 1200,
    icon: "👗",
    description: "Deliver Shibuya trend kits to Akiba pop idol agencies!"
  },
  {
    id: "mission_2",
    title: "Microchips to Shinjuku",
    cargoId: "akiba_gpu",
    originIndex: 14, // Akihabara
    targetIndex: 3, // Shinjuku
    rewardYen: 19500,
    rewardPoints: 1600,
    icon: "⚡",
    description: "Transport quantum GPUs from Akihabara to Shinjuku R&D lab!"
  },
  {
    id: "mission_3",
    title: "Deluxe Ekiben to Shinagawa",
    cargoId: "tokyo_ekiben",
    originIndex: 16, // Tokyo
    targetIndex: 18, // Shinagawa
    rewardYen: 13500,
    rewardPoints: 1100,
    icon: "🍱",
    description: "Cater Tokyo Station Wagyu bento for the Shinagawa Shinkansen express!"
  },
  {
    id: "mission_4",
    title: "Rare Panda Souvenirs to Shibuya",
    cargoId: "ueno_panda",
    originIndex: 13, // Ueno
    targetIndex: 0, // Shibuya
    rewardYen: 12500,
    rewardPoints: 1000,
    icon: "🐼",
    description: "Stock the Shibuya Scramble souvenir boutique with Ueno plushies!"
  },
  {
    id: "mission_5",
    title: "Fresh Tuna to Shinjuku Dining",
    cargoId: "shinagawa_tuna",
    originIndex: 18, // Shinagawa
    targetIndex: 3, // Shinjuku
    rewardYen: 18000,
    rewardPoints: 1500,
    icon: "🐟",
    description: "Rush delivery of Shinagawa bluefin sashimi for Shinjuku luxury restaurants!"
  }
];

export const TRAIN_LIVERIES = [
  {
    id: "yamanote",
    name: "Emerald Loop Line",
    japanese: "山手グリーン",
    color: "#00965e",
    accent: "#ffffff",
    description: "Tokyo's iconic ring line, known for punctuality and high frequency."
  },
  {
    id: "chuo",
    name: "Sunset Rapid Line",
    japanese: "中央オレンジ",
    color: "#f15a24",
    accent: "#ffffff",
    description: "The high-speed orange commuter express cutting east-west across Tokyo."
  },
  {
    id: "keihin",
    name: "Skyline Coastal Line",
    japanese: "京浜スカイブルー",
    color: "#00a4e4",
    accent: "#ffffff",
    description: "The coastal corridor train connecting Tokyo and Shinagawa toward Yokohama."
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

export function getStationU(stationIndex) {
  return (((stationIndex % STATIONS.length) + STATIONS.length) % STATIONS.length) / STATIONS.length;
}
