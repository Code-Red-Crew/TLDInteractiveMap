interface LegalSection {
  title: string;
  paragraphs: readonly string[];
  points?: readonly string[];
  /** Paragraphs below the points. */
  more?: readonly string[];
  links?: readonly { label: string; href: string }[];
}

const sections: readonly LegalSection[] = [
  {
    title: 'In short',
    paragraphs: [],
    points: [
      'There are no accounts, ads or tracking cookies, and nothing is sold.',
      'Your runs, notes, markers, routes and areas stay in your browser. We cannot see them.',
      'Visits are counted, without cookies.',
      'The company that hosts the site logs IP addresses, as web hosts do.',
      'We receive what you write only if you send us feedback.',
    ],
  },
  {
    title: 'Who runs the site',
    paragraphs: [
      'TLD Interactive Map is a free, non-commercial project by Code Red Crew, a group of fans. In this notice, "we" means Code Red Crew.',
      'For questions about privacy or this site, open an issue on GitHub. Issues are public, so leave out personal details.',
    ],
    links: [
      {
        label: 'Contact us on GitHub',
        href: 'https://github.com/Code-Red-Crew/TLDInteractiveMap/issues',
      },
    ],
  },
  {
    title: 'What is saved in your browser',
    paragraphs: [
      'The site saves the following on your device, because it cannot remember your progress otherwise:',
    ],
    points: [
      'your runs, with found markers, notes, and your own markers, routes and areas',
      'how you want the map to look, what the legend shows, and that you closed the welcome message',
      'a copy of the save of the game that you open on a map, until you close it there',
    ],
    more: [
      'None of this is sent to us. It stays until you delete it: remove single things on the map, or clear the data of this site in the settings of your browser. Clearing it also deletes your runs, so export them under "Backup" first if you want to keep them.',
      'A link made with "Share with a friend" holds the things you chose inside the link itself. Anyone who has the link can read them. That part of the link is not sent to the host of the site or to the visit counter.',
    ],
  },
  {
    title: 'Counting visits',
    paragraphs: [
      'We use Cloudflare Web Analytics to learn how many people use the site and whether it loads fast enough. When you open the site, a script reports the following to Cloudflare:',
    ],
    points: [
      'the page you opened, and the page that led you here, both without the part of the address after "?" or "#"',
      'your browser, operating system and kind of device, with versions',
      'how long the page took to load and respond',
    ],
    more: [
      'Your browser has to show Cloudflare your IP address to reach it, and Cloudflare tells us the country of a visit. We see only totals, never single people or IP addresses. Cloudflare says that it uses no cookies or other storage in your browser for this, and does not recognise visitors by their IP address or browser.',
      'Cloudflare keeps the full data for 7 days and then a sample of it. We can look back over about six months.',
      'You can block static.cloudflareinsights.com with an ad blocker. The map works the same without it.',
    ],
    links: [
      {
        label: 'About Cloudflare Web Analytics',
        href: 'https://developers.cloudflare.com/web-analytics/about/',
      },
      { label: 'Privacy policy of Cloudflare', href: 'https://www.cloudflare.com/privacypolicy/' },
    ],
  },
  {
    title: 'Hosting',
    paragraphs: [
      'The site is hosted on GitHub Pages. GitHub logs and stores the IP address of every visitor for security. We have no access to these logs and do not decide how long they are kept.',
    ],
    links: [
      {
        label: 'Privacy statement of GitHub',
        href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
      },
    ],
  },
  {
    title: 'Feedback',
    paragraphs: [
      'The feedback form is on Google Forms and opens only when you choose it. We get your answers and the place on the map that you report. Your runs, notes and own markers are not sent.',
      'Google may ask you to sign in, but the form does not show us your name or email address. Please do not write personal details in it. We keep answers for as long as they help us to improve the map.',
    ],
    links: [{ label: 'Privacy policy of Google', href: 'https://policies.google.com/privacy' }],
  },
  {
    title: 'Donations',
    paragraphs: [
      'You can support the map with a donation in crypto. It is voluntary, and you get nothing in return: the whole map is free for everyone.',
      'You send a donation from your own wallet, not through this site. The site only shows our address and does not learn whether you donate. Payments are public on the blockchain: anyone, including us, can see the address you send from, the amount and the time, and nobody can delete them.',
    ],
  },
  {
    title: 'Why we may do this, and your rights',
    paragraphs: [
      'Where the GDPR or a similar law applies, we rely on our legitimate interest in keeping the site safe, seeing whether it is used and works well, and answering feedback. You do not have to give us any data to use the map. There is no profiling and there are no automated decisions about you.',
      'Cloudflare, GitHub and Google may process data in the United States and other countries. Their privacy policies, linked above, explain how they protect it.',
      'Depending on where you live, you can ask to see, correct or delete your personal data, ask to limit its use, object to its use, or receive a copy. You can also complain to the data protection authority of your country. We hold nothing that tells us who a visitor was, so we may be unable to find data about you. For data held by Cloudflare, GitHub or Google, you can also ask them.',
    ],
  },
  {
    title: 'Using the map',
    paragraphs: [
      'The site is offered as it is, without any warranty. The map can have mistakes or be out of date, some maps, interiors and models can be broken, and the site can change or be unavailable. Export your runs to keep a safe copy.',
      'You may use the site and share links to it. The code and the design of the site belong to Code Red Crew; all rights reserved. This does not cover The Long Dark or anything shown from it.',
      'If you own other rights to something shown here and want it changed or removed, contact us on GitHub.',
    ],
  },
  {
    title: 'What belongs to Hinterland',
    paragraphs: [
      'The Long Dark belongs to Hinterland Studio Inc. So does everything that this site shows from the game, such as its maps, places, interiors, models, items and names. We claim no rights in any of it, also where we drew it ourselves.',
      'Hinterland can ask us at any time to change or remove any part of this site, or to take down the whole site, and we will do so. An issue on GitHub is enough.',
    ],
    links: [
      {
        label: 'Contact us on GitHub',
        href: 'https://github.com/Code-Red-Crew/TLDInteractiveMap/issues',
      },
    ],
  },
  {
    title: 'Changes',
    paragraphs: [
      'When the site starts to handle data differently, we update this page and the date at the top.',
    ],
  },
];

/** The privacy and legal notice. Apart from `en.ts`, because the build makes a page of it. Keep it true: change it with the code. */
export const legalText = {
  title: 'Privacy and legal notice',
  description:
    'What TLD Interactive Map saves in your browser, how visits are counted, and who runs the site.',
  updated: 'Last updated: 28 December 2026',
  back: 'Open the map',
  disclaimer:
    'Fan-made map. TLD Interactive Map is an independent project and has not been authorized, sponsored, or otherwise approved by Hinterland Studio Inc.',
  trademark:
    'The Long Dark is a trademark of Hinterland Studio Inc., registered in the United States and other countries.',
  ownership:
    'The Long Dark and everything shown here from the game, such as maps, interiors, models and names, belong to Hinterland Studio Inc. If Hinterland asks us to, we will remove any part of this site, or all of it.',
  sections,
};
