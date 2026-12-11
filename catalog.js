// Keep each playable ID identical to its folder name, including spaces and case.
const playables = [
    {
        id: "BOB-duck-joy",
        game: "bob",
        addedAt: "2026-10-19T00:00:00+05:00",
        title: "BOB duck joy",
        desc: "BOB duck joy playable.",
        icon: "fa-solid fa-gamepad",
        color: "#facc15",
        category: "Action"
    },
    {
        id: "BOB_DUCKHook",
        game: "bob",
        addedAt: "2026-10-19T00:00:00+05:00",
        title: "BOB_DUCKHook",
        desc: "BOB DuckHook playable.",
        icon: "fa-solid fa-gamepad",
        color: "#facc15",
        category: "Action"
    },
    {
        id: "BOB_SnailHook",
        game: "bob",
        addedAt: "2026-10-19T00:00:00+05:00",
        title: "BOB_SnailHook",
        desc: "BOB SnailHook playable.",
        icon: "fa-solid fa-gamepad",
        color: "#facc15",
        category: "Action"
    },
    {
        id: "BOB_DuckVersoin_!",
        game: "bob",
        addedAt: "2026-10-15T00:00:00+05:00",
        title: "BOB_DuckVersoin_!",
        desc: "BOB duck version playable.",
        icon: "fa-solid fa-gamepad",
        color: "#facc15",
        category: "Action"
    },
    {
        id: "King-Only-Shoot-when-Stopped",
        game: "king",
        addedAt: "2026-09-25T16:11:45+05:00",
        title: "King Only Shoot when Stopped",
        desc: "Action playable where the king shoots only after stopping movement.",
        icon: "fa-solid fa-crosshairs",
        color: "#eab308",
        category: "Action"
    },
    {
        id: "King-Shoot_While_Run",
        game: "king",
        addedAt: "2026-09-25T16:11:45+05:00",
        title: "King-Shoot_While_Run",
        desc: "Fast-paced action playable featuring shooting while running.",
        icon: "fa-solid fa-person-running",
        color: "#f97316",
        category: "Action"
    },
    {
        id: "wordscapes-solitaire-tripledot",
        game: "wordscapes-solitaire",
        addedAt: "2026-08-31T15:09:10+05:00",
        title: "WordScapes Solitaire - TriplleDot",
        desc: "Word solitaire playable featuring an exploration-themed card puzzle.",
        icon: "fa-solid fa-font",
        color: "#0ea5e9",
        category: "Puzzle"
    },
    {
        id: "touseef-x-goodgamestudio-test",
        game: "goodgame-studios",
        addedAt: "2026-08-24T10:13:48+05:00",
        title: "Touseef X GoodGameStudio-Test",
        desc: "Playable test collaboration between Touseef and GoodGameStudio.",
        icon: "fa-solid fa-gamepad",
        color: "#8b5cf6",
        category: "Prototype"
    },
    {
        id: "wip-goog-games-studio",
        game: "goodgame-studios",
        addedAt: "2026-09-30T16:46:44+05:00",
        title: "WIP Goog Games Studio",
        desc: "Work-in-progress playable build from Goog Games Studio.",
        icon: "fa-solid fa-gamepad",
        color: "#8b5cf6",
        category: "Prototype"
    },
    {
        id: "wild-boar-variant-sniper-hunt",
        game: "sniper-hunt",
        addedAt: "2026-08-17T15:47:30+05:00",
        title: "Wild Boar Variant Sniper Hunt",
        desc: "Animal hunting playable featuring a wild boar sniper hunt variant.",
        icon: "fa-solid fa-crosshairs",
        color: "#22c55e",
        category: "Action"
    },
    {
        id: "sniper-playable-test-emma",
        game: "sniper-hunt",
        addedAt: "2026-08-09T17:03:11+05:00",
        title: "Sniper Playable test - Emma",
        desc: "Sniper hunting playable build prepared for Emma's gameplay testing.",
        icon: "fa-solid fa-crosshairs",
        color: "#ef4444",
        category: "Action"
    },
    {
        id: "bitcoin-miner-3-8-7",
        game: "bitcoin-miner",
        addedAt: "2026-08-03T21:31:42+05:00",
        title: "Bitcoin Miner",
        desc: "Cocos Creator 3.8.7 playable build for the Bitcoin Miner game.",
        icon: "fa-solid fa-bitcoin-sign",
        color: "#f59e0b",
        category: "Idle"
    },
    {
        id: "bitcoin-miner-hassan-version",
        game: "bitcoin-miner",
        addedAt: "2026-08-12T16:08:31+05:00",
        title: "Bitcoin Miner Hassan Version",
        desc: "Bitcoin Miner playable build prepared as Hassan's version.",
        icon: "fa-solid fa-bitcoin-sign",
        color: "#fbbf24",
        category: "Idle"
    },
    {
        id: "bm-uswa-version",
        game: "bitcoin-miner",
        addedAt: "2026-08-12T17:07:10+05:00",
        title: "BM-Uswa Version",
        desc: "Bitcoin Miner playable build prepared as Uswa's version.",
        icon: "fa-solid fa-bitcoin-sign",
        color: "#facc15",
        category: "Idle"
    },
    {
        id: "idle-mine",
        game: "idle-mine",
        addedAt: "2026-06-09T13:12:55+05:00",
        title: "Idle Bitcoin Miner",
        desc: "Tap to mine, upgrade fast, and grow a compact idle economy.",
        icon: "fa-solid fa-hammer",
        color: "#fbbf24",
        category: "Idle"
    },
    {
        id: "Horde-v2",
        game: "horde",
        addedAt: "2026-06-11T16:21:15+05:00",
        title: "Horde v2",
        desc: "A horde survival playable focused on fast enemy pressure.",
        icon: "fa-solid fa-shield-halved",
        color: "#fb7185",
        category: "Action"
    },
    {
        id: "Horde-v3",
        game: "horde",
        addedAt: "2026-06-12T12:09:56+05:00",
        title: "Horde v3",
        desc: "Updated horde test with stronger pacing and cleaner iteration.",
        icon: "fa-solid fa-bolt",
        color: "#38bdf8",
        category: "Action"
    },
    {
        id: "Idle-MineJS",
        game: "idle-mine",
        addedAt: "2026-07-09T13:06:58+05:00",
        title: "Idle Mine JS",
        desc: "JavaScript version of the mining loop for quick browser testing.",
        icon: "fa-solid fa-code",
        color: "#34d399",
        category: "Prototype"
    },
    {
        id: "Id_Joystick_V5",
        game: "idle-mine",
        addedAt: "2026-07-15T16:14:10+05:00",
        title: "Idle Mine Joystick V5",
        desc: "Joystick-controlled Idle Mine playable for testing the latest movement experience.",
        icon: "fa-solid fa-gamepad",
        color: "#a78bfa",
        category: "Prototype"
    },
    {
        id: "Id_Joystick_V7 copy",
        game: "idle-mine",
        addedAt: "2026-07-15T17:24:22+05:00",
        title: "Idle Mine Joystick V7",
        desc: "Updated joystick-controlled Idle Mine playable with the latest gameplay iteration.",
        icon: "fa-solid fa-gamepad",
        color: "#22d3ee",
        category: "Prototype"
    },
    {
        id: "Id_Joystick_V8 ",
        game: "idle-mine",
        addedAt: "2026-07-15T17:24:22+05:00",
        title: "Idle Mine Joystick V8",
        desc: "Latest joystick-controlled Idle Mine playable for browser and mobile testing.",
        icon: "fa-solid fa-gamepad",
        color: "#f472b6",
        category: "Prototype"
    },
    {
        id: "Id_Joystick_V9  ",
        game: "idle-mine",
        addedAt: "2026-07-15T17:24:22+05:00",
        title: "Idle Mine Joystick V9",
        desc: "Version 9 of the joystick-controlled Idle Mine playable for the latest gameplay testing.",
        icon: "fa-solid fa-gamepad",
        color: "#fb923c",
        category: "Prototype"
    },
    {
        id: "Id_Joystick_V11",
        game: "idle-mine",
        addedAt: "2026-07-17T19:09:07+05:00",
        title: "Idle Mine Joystick V11",
        desc: "Version 11 of the joystick-controlled Idle Mine playable for the latest gameplay testing.",
        icon: "fa-solid fa-gamepad",
        color: "#60a5fa",
        category: "Prototype"
    },
    {
        id: "BE_infinteLickcerUpgrades",
        game: "business-empire",
        addedAt: "2026-09-16T17:33:59+05:00",
        title: "BE_infinteLickcerUpgrades",
        desc: "Business Empire playable featuring infinite clicker upgrades.",
        icon: "fa-solid fa-building",
        color: "#f59e0b",
        category: "Idle"
    },
    {
        id: "be-upgrades-v2",
        game: "business-empire",
        addedAt: "2026-09-18T12:45:54+05:00",
        title: "BE_upgrade V2",
        desc: "Business Empire upgrade playable version 2.",
        icon: "fa-solid fa-ship",
        color: "#0ea5e9",
        category: "Idle"
    }
    ,{
        id: "pug-burst-playable",
        game: "pug-burst",
        title: "Pug Burst Playable",
        desc: "Pig Burst playable build for browser testing.",
        icon: "fa-solid fa-paw",
        color: "#f97316",
        category: "Action"
    },{
        id: "goodgames-playable-v2-wip",
        game: "goodgame-studios",
        addedAt: "2026-10-22T15:24:00+05:00",
        title: "GoodGames Playable V2 WIP",
        desc: "Work-in-progress GoodGames playable build for browser testing.",
        icon: "fa-solid fa-gamepad",
        color: "#8b5cf6",
        category: "Prototype"
    },{
        id: "arrow-earn-and-cash",
        game: "arrows-and-earn",
        addedAt: "2026-10-27T20:06:00+05:00",
        title: "Arrow Earn And Cash",
        desc: "Arrow-based earn-and-cash playable build for browser testing.",
        icon: "fa-solid fa-bullseye",
        color: "#22c55e",
        category: "Action"
    },{
        id: "hype-2-aligator-2-boar",
        game: "hype",
        addedAt: "2026-10-30T00:00:00+05:00",
        title: "HYPE 2 Aligator 2 Boar",
        desc: "Animal Hunt playable featuring alligator and wild boar action.",
        icon: "fa-solid fa-crosshairs",
        color: "#22c55e",
        category: "Action"
    },{
        id: "bounty-hunter-playable-cocos",
        game: "bounty-hunters",
        addedAt: "2026-11-30T00:00:00+05:00",
        title: "BOunty Hinter Playable Cocos",
        desc: "Bounty Hunter playable build made with Cocos.",
        icon: "fa-solid fa-crosshairs",
        color: "#f97316",
        category: "Action"
    },{
        id: "bountry-hunters-without-wallet",
        game: "bounty-hunters",
        addedAt: "2026-12-07T00:00:00+05:00",
        title: "Bountry Hunters Witout wallet",
        desc: "Bounty Hunters playable build without wallet mechanics.",
        icon: "fa-solid fa-crosshairs",
        color: "#22c55e",
        category: "Action"
    },{
        id: "bounty-hunters-cashapp",
        game: "bounty-hunters",
        addedAt: "2026-12-07T00:00:00+05:00",
        title: "Bounty Hunters CashApp",
        desc: "Bounty Hunters playable build featuring CashApp rewards.",
        icon: "fa-solid fa-bitcoin-sign",
        color: "#22c55e",
        category: "Action"
    },{
        id: "bounty-hinters-simple-cashout",
        game: "bounty-hunters",
        addedAt: "2026-12-07T00:00:00+05:00",
        title: "Bounty Hinters Simple Cashout",
        desc: "Bounty Hunters playable build with a simple cashout flow.",
        icon: "fa-solid fa-bitcoin-sign",
        color: "#16a34a",
        category: "Action"
    },{
        id: "cashfactory",
        game: "cash-factory",
        addedAt: "2026-12-10T00:00:00+05:00",
        title: "Cashfactory",
        desc: "Cash factory playable build for browser testing.",
        icon: "fa-solid fa-building",
        color: "#f59e0b",
        category: "Idle"
    }
];

// Add games here, then reference each game ID from its builds above.
const games = [
    { id: "cash-factory", name: "Cash Factory", cover: "cash-factory.jpg" },
    { id: "bounty-hunters", name: "Bounty Hunters", cover: "bounty-hunters.jpg" },
    { id: "bitcoin-miner", name: "Bitcoin Miner", cover: "bitcoin-miner.jpg" },
    { id: "idle-mine", name: "Idle Mine", cover: "idle-mine.jpg" },
    { id: "bob", name: "BOB", cover: "bob.jpg" },
    { id: "business-empire", name: "Business Empire", cover: "business-empire.jpg" },
    { id: "king", name: "King", cover: "king.jpg" },
    { id: "horde", name: "Horde", cover: "horde.jpg" },
    { id: "sniper-hunt", name: "Sniper Hunt", cover: "sniper-hunt.jpg" },
    { id: "goodgame-studios", name: "Goodgame Studios", cover: "goodgame-studios.jpg" },
    { id: "wordscapes-solitaire", name: "WordScapes Solitaire" },
    { id: "pug-burst", name: "Pug Burst", cover: "pug-burst.jpg" },
    { id: "arrows-and-earn", name: "Arrows & Earn", cover: "arrows-and-earn.jpg" },
    { id: "hype", name: "HYPE", cover: "hype.jpg" },
];
