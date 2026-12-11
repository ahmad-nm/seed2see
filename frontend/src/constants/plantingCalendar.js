/**
 * What to sow each month, written for a warm, Mediterranean-type climate
 * (mild wet winters, hot dry summers). Adjust freely to your region.
 *
 * `search` links the plant to the shop (/products?search=...). Leave it out for
 * plants the shop doesn't sell yet.
 */
export const CLIMATE_NOTE = "For warm, Mediterranean-type climates. Shift by a few weeks for cooler regions.";

export const PLANTING_CALENDAR = [
    // January
    [
        { name: "Spinach", emoji: "🥬", tip: "Sow outdoors in cool, moist soil", search: "Spinach" },
        { name: "Strawberries", emoji: "🍓", tip: "Start seeds indoors in a warm spot", search: "Strawberry" },
        { name: "Roses", emoji: "🌹", tip: "Sow after 4–6 weeks of cold in the fridge", search: "Rose" },
        { name: "Broad beans", emoji: "🫘", tip: "Direct sow, 5 cm deep" },
    ],
    // February
    [
        { name: "Tomatoes", emoji: "🍅", tip: "Start indoors, 6–8 weeks before planting out", search: "Tomato" },
        { name: "Carrots", emoji: "🥕", tip: "Sow thinly in loose, stone-free soil", search: "Carrot" },
        { name: "Spinach", emoji: "🥬", tip: "Last outdoor sowings before the heat", search: "Spinach" },
        { name: "Lavender", emoji: "💜", tip: "Surface-sow indoors after cold treatment", search: "Lavender" },
    ],
    // March
    [
        { name: "Tomatoes", emoji: "🍅", tip: "Pot on indoor seedlings, sow more", search: "Tomato" },
        { name: "Basil", emoji: "🌿", tip: "Sow indoors on a warm windowsill", search: "Basil" },
        { name: "Sunflowers", emoji: "🌻", tip: "Direct sow once soil reaches 10 °C", search: "Sunflower" },
        { name: "Wildflowers", emoji: "🌼", tip: "Scatter on bare, raked soil", search: "Wildflower" },
        { name: "Mint", emoji: "🌱", tip: "Surface-sow in pots, keep moist", search: "Mint" },
    ],
    // April
    [
        { name: "Cucumbers", emoji: "🥒", tip: "Sow outdoors once nights stay warm", search: "Cucumber" },
        { name: "Basil", emoji: "🌿", tip: "Plant out or direct sow in full sun", search: "Basil" },
        { name: "Sunflowers", emoji: "🌻", tip: "Sow every 2 weeks for blooms all summer", search: "Sunflower" },
        { name: "Aloe vera", emoji: "🪴", tip: "Sow in gritty mix, keep warm", search: "Aloe" },
        { name: "Cacti", emoji: "🌵", tip: "Warmth and light speed germination", search: "Cactus" },
    ],
    // May
    [
        { name: "Cucumbers", emoji: "🥒", tip: "Give them a trellis to climb", search: "Cucumber" },
        { name: "Basil", emoji: "🌿", tip: "Pinch tips for bushy plants", search: "Basil" },
        { name: "Sunflowers", emoji: "🌻", tip: "Last main sowing for summer flowers", search: "Sunflower" },
        { name: "Okra", emoji: "🌶️", tip: "Loves heat: sow directly in warm soil" },
    ],
    // June
    [
        { name: "Basil", emoji: "🌿", tip: "Sow a second batch for autumn pesto", search: "Basil" },
        { name: "Cucumbers", emoji: "🥒", tip: "A late sowing for an autumn crop", search: "Cucumber" },
        { name: "Mint", emoji: "🌱", tip: "Grow in partial shade during heat waves", search: "Mint" },
        { name: "Green beans", emoji: "🫛", tip: "Water deeply, mulch the soil" },
    ],
    // July
    [
        { name: "Carrots", emoji: "🥕", tip: "Sow for an autumn harvest, keep moist", search: "Carrot" },
        { name: "Cabbage family", emoji: "🥦", tip: "Start seedlings in shade for autumn" },
        { name: "Green beans", emoji: "🫛", tip: "Quick crop before the cooler months" },
    ],
    // August
    [
        { name: "Carrots", emoji: "🥕", tip: "Sow thinly; shade the row in the heat", search: "Carrot" },
        { name: "Lettuce", emoji: "🥗", tip: "Start in shade, plant out in September" },
        { name: "Cabbage family", emoji: "🥦", tip: "Plant out seedlings on a cool evening" },
    ],
    // September
    [
        { name: "Spinach", emoji: "🥬", tip: "Sow as temperatures drop", search: "Spinach" },
        { name: "Carrots", emoji: "🥕", tip: "Main autumn sowing", search: "Carrot" },
        { name: "Lavender", emoji: "💜", tip: "Sow now to overwinter as young plants", search: "Lavender" },
        { name: "Wildflowers", emoji: "🌼", tip: "Autumn sowing = earlier spring blooms", search: "Wildflower" },
        { name: "Mint", emoji: "🌱", tip: "Sow in pots for a winter windowsill", search: "Mint" },
    ],
    // October
    [
        { name: "Spinach", emoji: "🥬", tip: "Successive sowings every 3 weeks", search: "Spinach" },
        { name: "Wildflowers", emoji: "🌼", tip: "Let winter rain do the watering", search: "Wildflower" },
        { name: "Strawberries", emoji: "🍓", tip: "Plant out young plants now", search: "Strawberry" },
        { name: "Garlic", emoji: "🧄", tip: "Plant cloves pointy end up" },
    ],
    // November
    [
        { name: "Spinach", emoji: "🥬", tip: "Thrives in cool, damp weather", search: "Spinach" },
        { name: "Wildflowers", emoji: "🌼", tip: "Last chance for autumn sowing", search: "Wildflower" },
        { name: "Roses", emoji: "🌹", tip: "Sow outdoors and let winter chill the seeds", search: "Rose" },
        { name: "Broad beans", emoji: "🫘", tip: "Sow for an early spring crop" },
    ],
    // December
    [
        { name: "Roses", emoji: "🌹", tip: "Start cold treatment in the fridge", search: "Rose" },
        { name: "Strawberries", emoji: "🍓", tip: "Plan and order seeds for January", search: "Strawberry" },
        { name: "Garlic", emoji: "🧄", tip: "Still time to plant cloves" },
        { name: "Lettuce", emoji: "🥗", tip: "Sow in a sheltered, sunny spot" },
    ],
];
