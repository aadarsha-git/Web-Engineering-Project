export const users = [
  {
    id: 1,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    role: 'Frontend Engineer',
    company: 'Himalayan Labs',
    city: 'Kathmandu, NP',
    joined: '2023-02-14',
    hue: 238,
    bio: 'Builds accessible interfaces and spends far too much time tuning CSS grid. Currently exploring React Server Components and design systems.',
    skills: ['React', 'TypeScript', 'Design systems'],
  },
  {
    id: 2,
    name: 'Maya Gurung',
    email: 'maya.gurung@example.com',
    role: 'Product Designer',
    company: 'Cloudleaf',
    city: 'Pokhara, NP',
    joined: '2022-08-03',
    hue: 316,
    bio: 'Turns messy product ideas into calm, usable flows. Prototypes in code when static mockups are not enough.',
    skills: ['Figma', 'Prototyping', 'Accessibility'],
  },
  {
    id: 3,
    name: 'Niraj Bhattarai',
    email: 'niraj.bhattarai@example.com',
    role: 'Full-stack Developer',
    company: 'ITEX',
    city: 'Lalitpur, NP',
    joined: '2021-01-19',
    hue: 174,
    bio: 'Enjoys the boundary between React and Node. Believes a good error state is part of the feature, not an afterthought.',
    skills: ['React', 'Node.js', 'PostgreSQL'],
  },
  {
    id: 4,
    name: 'Sofia Martinez',
    email: 'sofia.martinez@example.com',
    role: 'Accessibility Specialist',
    company: 'OpenCanvas',
    city: 'Barcelona, ES',
    joined: '2020-11-05',
    hue: 28,
    bio: 'Tests with a keyboard first and a mouse second. Helps teams ship interfaces that work for more people.',
    skills: ['WCAG', 'Screen readers', 'Inclusive design'],
  },
  {
    id: 5,
    name: 'Kenji Watanabe',
    email: 'kenji.watanabe@example.com',
    role: 'React Engineer',
    company: 'Sakura Tech',
    city: 'Tokyo, JP',
    joined: '2023-06-27',
    hue: 205,
    bio: 'Performance-minded frontend engineer. Likes small components, clear data flow, and measuring before optimizing.',
    skills: ['React', 'Vite', 'Web performance'],
  },
  {
    id: 6,
    name: 'Amara Okafor',
    email: 'amara.okafor@example.com',
    role: 'Engineering Manager',
    company: 'BrightPath',
    city: 'Lagos, NG',
    joined: '2019-04-12',
    hue: 144,
    bio: 'Former frontend lead who now helps teams grow. Still reviews the occasional pull request for old times sake.',
    skills: ['Leadership', 'Architecture', 'Mentoring'],
  },
  {
    id: 7,
    name: 'Leo Fischer',
    email: 'leo.fischer@example.com',
    role: 'Platform Engineer',
    company: 'Nordwind',
    city: 'Berlin, DE',
    joined: '2022-02-21',
    hue: 262,
    bio: 'Connects frontend deployments to reliable infrastructure. Has strong opinions about caching headers.',
    skills: ['CI/CD', 'Docker', 'Observability'],
  },
  {
    id: 8,
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    role: 'Data UI Engineer',
    company: 'Monsoon Analytics',
    city: 'Bengaluru, IN',
    joined: '2024-03-08',
    hue: 338,
    bio: 'Makes dense data feel approachable. Spends her days between charting libraries and usability tests.',
    skills: ['Data viz', 'React', 'D3'],
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function getUserById(id) {
  return users.find((user) => String(user.id) === String(id));
}

/**
 * Bonus: React Router data-router loader for /users/:id.
 * The delayed promise makes the router's pending state visible.
 */
export async function userDetailLoader({ params }) {
  await wait(250);

  const user = getUserById(params.id);

  if (!user) {
    throw new Response('We could not find a user with that id.', {
      status: 404,
      statusText: 'User not found',
    });
  }

  return user;
}
