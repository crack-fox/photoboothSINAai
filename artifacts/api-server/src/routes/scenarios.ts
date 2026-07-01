import { Router } from "express";
import { logger } from "../lib/logger";

const router = Router();

export const SCENARIOS = [
  {
    id: "viking",
    name: "Viking Warrior",
    description: "A fearless Norse warrior from the age of Vikings",
    emoji: "⚔️",
    category: "Historical",
    promptHint: "Viking warrior with braided beard, horned helmet, fur-lined armor, holding an axe, standing in a misty fjord at golden hour",
  },
  {
    id: "pilot",
    name: "Airline Pilot",
    description: "A seasoned commercial airline captain",
    emoji: "✈️",
    category: "Professional",
    promptHint: "airline pilot in full captain's uniform with four gold stripes, standing in cockpit of a Boeing 747, dramatic lighting",
  },
  {
    id: "judge",
    name: "Federal Judge",
    description: "A distinguished U.S. Federal Court judge",
    emoji: "⚖️",
    category: "Professional",
    promptHint: "federal judge wearing black judicial robes, seated at an imposing mahogany bench, American flag in background, law library",
  },
  {
    id: "aws-cto",
    name: "AWS CTO",
    description: "A tech visionary leading cloud infrastructure",
    emoji: "☁️",
    category: "Tech",
    promptHint: "senior tech executive in modern office, AWS logo subtle in background, confident pose, business casual attire, Silicon Valley setting",
  },
  {
    id: "astronaut",
    name: "NASA Astronaut",
    description: "A brave explorer of the cosmos",
    emoji: "🚀",
    category: "Adventure",
    promptHint: "NASA astronaut in full spacesuit, visor reflecting Earth from orbit, ISS airlock in background, dramatic space lighting",
  },
  {
    id: "samurai",
    name: "Samurai Warrior",
    description: "An honorable feudal Japanese samurai",
    emoji: "🗡️",
    category: "Historical",
    promptHint: "Japanese samurai in traditional lamellar armor (yoroi), holding a katana, cherry blossoms falling, misty mountain temple background",
  },
  {
    id: "surgeon",
    name: "Lead Surgeon",
    description: "A world-renowned neurosurgeon",
    emoji: "🏥",
    category: "Professional",
    promptHint: "neurosurgeon in scrubs and surgical mask pulled down, operating room with high-tech equipment, confident expression, dramatic OR lighting",
  },
  {
    id: "rockstar",
    name: "Rock Star",
    description: "A legendary arena rock musician",
    emoji: "🎸",
    category: "Entertainment",
    promptHint: "rock star on stage at massive arena concert, guitar in hand, dramatic stage lighting with pyrotechnics, crowd of thousands in background",
  },
  {
    id: "president",
    name: "World Leader",
    description: "A commanding head of state",
    emoji: "🏛️",
    category: "Leadership",
    promptHint: "world leader at a presidential podium, flags behind them, formal suit, confident and authoritative pose, press conference setting",
  },
  {
    id: "explorer",
    name: "Arctic Explorer",
    description: "A daring polar expedition leader",
    emoji: "🧭",
    category: "Adventure",
    promptHint: "arctic explorer in heavy expedition gear, standing on polar ice, Northern Lights (aurora borealis) glowing overhead, sled dogs nearby",
  },
];

router.get("/scenarios", (_req, res) => {
  logger.info("Listing scenarios");
  res.json(SCENARIOS);
});

export default router;
