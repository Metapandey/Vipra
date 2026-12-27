export const services = [
  {
    name: 'Satyanarayan Puja',
    icon: 'flower-outline',
    detail: 'A family prayer of gratitude with a reading of the katha.',
    minutes: 90,
  },
  {
    name: 'Griha Pravesh',
    icon: 'home-outline',
    detail: 'A blessing to mark the first day in a new home.',
    minutes: 90,
  },
  {
    name: 'Vivah',
    icon: 'heart-outline',
    detail: 'Discuss wedding rituals and the order of ceremonies.',
    minutes: 120,
  },
  {
    name: 'Saraswati Puja',
    icon: 'book-outline',
    detail: 'Celebrate learning, music and the arts.',
    minutes: 60,
  },
  {
    name: 'Janeu',
    icon: 'sunny-outline',
    detail: 'Prepare for the sacred thread ceremony.',
    minutes: 90,
  },
  {
    name: 'Shradh',
    icon: 'leaf-outline',
    detail: 'A remembrance ceremony to honour ancestors.',
    minutes: 60,
  },
  {
    name: 'Pandit consultation',
    icon: 'chatbubbles-outline',
    detail: 'Plan a conversation about dates, customs or preparation.',
    minutes: 20,
  },
] as const;

export const languages = ['Hindi', 'English', 'Kannada'] as const;
export const slots = ['08:00', '11:00', '15:00', '18:00'] as const;
export type Plan = {
  service: (typeof services)[number]['name'];
  language: (typeof languages)[number];
  date: string;
  time: (typeof slots)[number];
};

export function nextWeek(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + i, 12);
    const id = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    return {
      id,
      label: date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
    };
  });
}

export function savePlan(plans: Plan[], draft: Plan, editing?: Plan, now = new Date()) {
  if (
    !services.some((s) => s.name === draft.service) ||
    !slots.includes(draft.time) ||
    !languages.includes(draft.language)
  )
    throw new Error('Select a listed service, language and time.');
  if (!nextWeek(now).some((d) => d.id === draft.date))
    throw new Error('Choose a date in the next seven days.');
  if (editing && !plans.includes(editing)) throw new Error('This plan is no longer available.');
  const rest = plans.filter((p) => p !== editing);
  if (rest.some((p) => p.date === draft.date && p.time === draft.time)) {
    throw new Error('You already have a plan at this time. Choose another slot.');
  }
  return [...rest, { ...draft }].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
