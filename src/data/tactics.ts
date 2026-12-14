export interface Tactic {
  id: string;
  name: string;
  tell: string;
  script: string;
}

export const TACTICS: readonly Tactic[] = [
  {
    id: 'gaslighting',
    name: 'Gaslighting',
    tell: 'Attacks your memory, not the facts',
    script: 'I know what I heard.'
  },
  {
    id: 'goalposts',
    name: 'Moving Goalposts',
    tell: 'New condition appears after you meet the old one',
    script: 'You asked for X. I did X.'
  },
  {
    id: 'lovebomb',
    name: 'Love-Bombing / Withdrawal',
    tell: 'Intensity arrives too fast, disappears without cause',
    script: "I don't need to earn back what I didn't cause."
  },
  {
    id: 'bandwagon',
    name: 'Bandwagon Pressure',
    tell: 'Vague, unnamed "everyone"',
    script: 'Who specifically?'
  },
  {
    id: 'toneshift',
    name: 'Aggressive Tone Shift',
    tell: 'Reaction bigger than the issue',
    script: "Not while the volume's up."
  },
  {
    id: 'guilt',
    name: 'Guilt-Tripping',
    tell: 'Skips your point, goes to what you owe them',
    script: "That doesn't change what I'm able to do."
  },
  {
    id: 'silent',
    name: 'Silent Treatment',
    tell: 'Withdrawal with no signal or explanation',
    script: "I'm not going to guess what I did wrong."
  },
  {
    id: 'unauthorized',
    name: 'Unauthorized Actions',
    tell: 'Acts without permission, spending money or making decisions outside their authority',
    script: "This wasn't within the scope of what we agreed on. Let's review what was authorized."
  },
  {
    id: 'boundary-break',
    name: 'Boundary Violation',
    tell: 'Crosses established limits or rules you set upfront',
    script: "We agreed on this boundary. I need you to respect it going forward."
  },
  {
    id: 'unsure',
    name: 'Not sure / No clear match',
    tell: "Doesn't clearly match any pattern, or reads as a normal one-off moment",
    script: ''
  }
] as const;

export const getTacticById = (id: string): Tactic | undefined => {
  return TACTICS.find(t => t.id === id);
};
