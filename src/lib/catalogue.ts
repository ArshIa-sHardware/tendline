/**
 * 49 plain-language experience options. NOT a clinically validated scale.
 * Wording is ours; it needs review by a clinician and the Parkinson's community.
 */
const groups: [string, [string, string][]][] = [
  ['Movement', [
    ['Tremor', 'Shaking in a hand, foot or jaw'], ['Stiffness', 'Muscles feel tight or hard to move'], ['Slowness', 'Everything takes longer'],
    ['Freezing', 'Feet feel stuck to the floor'], ['Balance trouble', 'Feeling unsteady'], ['Extra movements (dyskinesia)', 'Twisting or jerking you did not mean to do'],
    ['Small hand movements', 'Fingers are clumsy'], ['Walking trouble', 'Walking feels harder than usual'], ['Shuffling steps', 'Short steps, feet barely lift'],
    ['Fall or near fall', 'You fell, or almost did'], ['Cramps or curling toes', 'Muscles pull or twist and hurt'], ['Less facial expression', 'Face feels still, fewer smiles show'],
  ]],
  ['Daily tasks', [
    ['Getting dressed', 'Buttons, zips or sleeves'], ['Turning in bed', 'Hard to roll over'], ['Getting up from a chair', 'Needing a few tries or a hand'],
    ['Writing', 'Writing gets small or shaky'], ['Eating with utensils', 'Cutting, lifting or spilling'], ['Bathing or grooming', 'Washing, shaving or brushing'],
    ['Cooking or chores', 'Jobs at home feel harder'],
  ]],
  ['Sleep and energy', [
    ['Insomnia', 'Can’t fall asleep or stay asleep'], ['Waking in the night', 'Waking up more than once'], ['Vivid or acted-out dreams', 'Talking, shouting or kicking in sleep'],
    ['Daytime sleepiness', 'Nodding off during the day'], ['Fatigue', 'Worn out, no energy'], ['Restless legs', 'An urge to keep moving your legs'],
    ['Waking too early', 'Up early and can’t get back to sleep'],
  ]],
  ['Thinking and speech', [
    ['Memory', 'Forgetting things'], ['Concentration', 'Hard to keep your attention'], ['Planning or multitasking', 'Steps or two jobs at once feel muddled'],
    ['Finding words', 'The word won’t come'], ['Soft or slurred speech', 'People ask you to repeat'], ['Confusion', 'Unsure where you are or what is happening'],
  ]],
  ['Mood and feelings', [
    ['Low mood', 'Sad or flat'], ['Anxiety', 'Worried or on edge'], ['Loss of interest', 'Not wanting to do things you enjoy'],
    ['Irritability', 'Short-tempered'], ['Stress', 'Feeling overwhelmed'], ["Seeing or hearing things others don't", 'People, shapes or sounds that are not there'],
  ]],
  ['Body and digestion', [
    ['Constipation', 'Hard or infrequent stools'], ['Swallowing', 'Coughing or food sticking'], ['Drooling', 'Extra saliva'], ['Nausea', 'Feeling sick'],
    ['Dizzy on standing', 'Lightheaded when you get up'], ['Urgent urination', 'Needing the toilet suddenly'], ['Sweating changes', 'Much more or less sweat'],
    ['Stomach discomfort', 'Aching or bloated'],
  ]],
  ['Other', [['Pain', 'Aching, burning or sharp'], ['Smell or taste changes', 'Food smells or tastes different'], ['Vision changes', 'Blurry, double or dry eyes']]],
];
export const CATALOGUE = groups.map(([group, pairs]) => ({ group, items: pairs.map(([name]) => name) }));
export const HELP: Record<string, string> = Object.fromEntries(groups.flatMap(([, pairs]) => pairs));
export const ALL_EXPERIENCES = CATALOGUE.flatMap((g) => g.items);
export const AREAS = [
  { name: 'Moving', groups: ['Movement', 'Daily tasks'] },
  { name: 'Sleep', groups: ['Sleep and energy'] },
  { name: 'Mind', groups: ['Mood and feelings', 'Thinking and speech'] },
  { name: 'Body', groups: ['Body and digestion', 'Other'] },
];
export const PRIORITIES = ['Walking on my own', 'Cooking', 'Writing', 'Playing music', 'Time with family', 'Community activities', 'My hobbies', 'Working'];
