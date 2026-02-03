
import { Task, Leader } from './types';

export const TASKS: Task[] = [
  { id: 0, name: "START", description: "The journey begins!", shortDesc: "Start" },
  { id: 1, name: "150k Fishing/WC XP", description: "Gain 150k XP in Fishing or Woodcutting.", shortDesc: "150k XP" },
  { id: 2, name: "20 Wintertodt", description: "Subdue the Wintertodt 20 times.", shortDesc: "20 WT" },
  { id: 3, name: "10 Barrows Kills", description: "10 Barrows chest loots.", shortDesc: "10 Barrows" },
  { id: 4, name: "50k Agility XP", description: "50,000 Agility experience.", shortDesc: "50k Agility" },
  { id: 5, name: "Clue Scrolls", description: "5 Easy, 3 Med, 2 Hard OR 1 Elite/Master.", shortDesc: "Clues" },
  { id: 6, name: "Chocolate Cake ***", description: "Bring any of the leaders chocolate cake.", shortDesc: "Cake" },
  { id: 7, name: "3 Scurrius Kills", description: "Defeat Scurrius 3 times.", shortDesc: "3 Scurrius" },
  { id: 8, name: "50k Slayer XP", description: "50,000 Slayer experience.", shortDesc: "50k Slayer" },
  { id: 9, name: "5 Huey Kills", description: "Vanquish the Hueycoatl 5 times.", shortDesc: "5 Huey" },
  { id: 10, name: "1 Zulrah Kill", description: "Defeat the Prophet of Zulrah.", shortDesc: "1 Zulrah" },
  { id: 11, name: "FINISH!", description: "Claim your rewards at the chest!", shortDesc: "Complete!" }
];

export const LEADERS: Leader[] = [
  { name: "System", password: "theplacepropercorn" },
  { name: "LCR Honda", password: "theplaceproperhonda" }
];

export const RANK_COLORS = [
  { name: 'Red', value: '#cc0000' },
  { name: 'Yellow', value: '#ffff00' },
  { name: 'Green', value: '#00cc00' },
  { name: 'Blue', value: '#0066ff' },
  { name: 'Purple', value: '#9900cc' },
  { name: 'Silver', value: '#c0c0c0' },
  { name: 'Bronze', value: '#cd7f32' }
];

export const EVENT_DETAILS = {
  startDate: "February 2nd",
  endDate: "February 16th",
  prizes: {
    first: "7,000,000 GP",
    second: "5,000,000 GP",
    third: "3,000,000 GP",
    bonus: "1,000,000 GP (Completion)",
    halfway: "500,000 GP (Tile 5)"
  },
  rules: [
    "Follow the trail and do each task in order for it to count.",
    "Anything done before arriving to the tile will have to be redone once you're properly there.",
    "Post your progress in the #clan-events discord channel with a '😎' emoji.",
    "The Chocolate Cake tile is a hide-and-seek special: Leaders might drop hints, but won't tell you their location straight up.",
    "Skipping tasks is not possible - trackers are being kept on all participating players.",
    "Verified leaders will update your progress here after you post proof in Discord."
  ]
};

export const WISE_OLD_MAN_URL = "https://wiseoldman.net/competitions/124596";
export const PROMO_IMAGE_URL = "https://cdn.discordapp.com/attachments/1467608301268111490/1467645184698355732/image.png?ex=6981cb57&is=698079d7&hm=f3b92b1b9ea9ae3a48a0f9f76c71b079f6bf6047e55cc3ea3cd7851517974733";

export const MAP_COORDS: Record<number, { x: number, y: number }> = {
  0: { x: 25.5, y: 22.5 },  // START
  1: { x: 36.5, y: 22.5 },  // 150k
  2: { x: 47.0, y: 22.5 },  // 20 WT
  3: { x: 57.5, y: 22.5 },  // 10 Barrows
  4: { x: 71.5, y: 27.5 },  // 50k Agility
  5: { x: 71.5, y: 47.5 },  // Clues
  6: { x: 56.5, y: 47.5 },  // Cake
  7: { x: 42.5, y: 47.5 },  // Scurrius
  8: { x: 24.5, y: 53.0 },  // 50k Slayer
  9: { x: 24.5, y: 76.0 },  // 5 Huey
  10: { x: 36.5, y: 76.0 }, // 1 Zulrah
  11: { x: 47.5, y: 76.0 }, // FINISH
};
