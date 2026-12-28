/**
 * 49 plain-language experience options. NOT a clinically validated scale.
 * Wording is ours; it needs review by a clinician and the Parkinson's community.
 */
export const CATALOGUE: { group: string; items: string[] }[] = [
  { group: 'Movement', items: ['Tremor', 'Stiffness', 'Slowness', 'Freezing', 'Balance trouble', 'Extra movements (dyskinesia)', 'Small hand movements', 'Walking trouble', 'Shuffling steps', 'Fall or near fall', 'Cramps or curling toes', 'Less facial expression'] },
  { group: 'Daily tasks', items: ['Getting dressed', 'Turning in bed', 'Getting up from a chair', 'Writing', 'Eating with utensils', 'Bathing or grooming', 'Cooking or chores'] },
  { group: 'Sleep and energy', items: ['Trouble falling asleep', 'Waking in the night', 'Vivid or acted-out dreams', 'Daytime sleepiness', 'Fatigue', 'Restless legs', 'Waking too early'] },
  { group: 'Thinking and speech', items: ['Memory', 'Concentration', 'Planning or multitasking', 'Finding words', 'Soft or slurred speech', 'Confusion'] },
  { group: 'Mood and feelings', items: ['Low mood', 'Anxiety', 'Loss of interest', 'Irritability', 'Stress', "Seeing or hearing things others don't"] },
  { group: 'Body and digestion', items: ['Constipation', 'Swallowing', 'Drooling', 'Nausea', 'Dizzy on standing', 'Urgent urination', 'Sweating changes', 'Stomach discomfort'] },
  { group: 'Other', items: ['Pain', 'Smell or taste changes', 'Vision changes'] },
];
export const ALL_EXPERIENCES = CATALOGUE.flatMap((g) => g.items);
export const COMMON = ['Tremor', 'Stiffness', 'Freezing', 'Slowness', 'Fatigue', 'Pain', 'Walking trouble', 'Low mood'];
export const PRIORITIES = ['Walking on my own', 'Cooking', 'Writing', 'Playing music', 'Time with family', 'Community activities', 'My hobbies', 'Working'];
