/**
 * Everything that might change about Rob lives here.
 * If Rob changes companies: edit `employer`, `loanPrograms` and `career`.
 */
export const site = {
  /** false = search engines are told to stay out. Flip to true at launch, after Rob and Mega approve. */
  live: false,
  previewUrl: 'https://galenmolk.github.io/bling/',
  liveUrl: 'https://robanrud.com/',

  name: 'Rob Anrud',
  title: 'Senior Account Executive',
  phone: { display: '503-756-8176', tel: '+15037568176' },
  email: 'robanrud@live.com',
  linkedin: 'https://www.linkedin.com/in/rob-anrud-17a37b6/',

  /** Square photo of Rob in /public, at least 1200 x 1200, e.g. 'rob.jpg'. Empty = placeholder in preview only. */
  photo: './rob.jpg',
  /** true while we use his LinkedIn photo. Adds a note under it in preview; set to false with the real photo. */
  photoIsPlaceholder: true,
  /** Rob's daily email. */
  report: {
    name: 'Rob’s Daily Rate & Product Update',
    /** Taken from his signup page, https://eepurl.com/hL5JJD. These IDs are public. */
    mailchimp: {
      action: 'https://mcfunding.us5.list-manage.com/subscribe/post',
      u: '8a3a204d29df3973841641da1',
      id: 'f89fb590ed',
    },
    /**
     * Picture of a past issue, e.g. './report.jpg' in /public. Hide rates and pricing before publishing it.
     * Empty = placeholder in preview, no picture once the site is live.
     */
    picture: '',
  },

  /** Rob's video room. */
  liveCall: {
    /** Room link. Empty = inactive button in preview, and no section at all once the site is live. */
    url: 'https://whereby.com/rob-anrud',
    /** Address of the status service (see status-worker/), ending in /status. Empty = no status shown. */
    statusUrl: 'https://rob-status.galenmolk.workers.dev/status',
    /** When he's usually there, to finish "I'm usually available ...", e.g. 'weekdays from 10 to noon Eastern'. */
    hours: '',
    /** One picture (Rob on a call) or two (Rob and a client, side by side). Get the client's permission first. */
    pictures: <{ src: string; alt: string }[]>[
      { src: './call-rob.jpg', alt: 'Rob on a video call' },
      { src: './call-visitor.jpg', alt: 'The person he’s talking to, smiling' },
    ],
  },

  employer: {
    name: 'Mega Capital Funding',
    legalName: 'Mega Capital Funding, Inc.',
    shortName: 'Mega',
    /** Logo file in /public, e.g. 'mega.svg'. Needs the company's written OK. Empty = name only. */
    logo: '',
    url: 'https://mcfunding.com/',
    nmls: '303203',
    nmlsUrl: 'https://www.nmlsconsumeraccess.org/',
    approvalUrl: 'https://mcfunding.com/become-a-broker/',
    portalUrl: 'https://mgenius.mcfunding.com',
    address: ['26637 Agoura Road, Ste. 100', 'Calabasas, CA 91302'],
  },

  /** No rates, LTVs, FICOs or payments here. Those trigger advertising disclosures and go stale. */
  loanPrograms: <{ name: string; detail?: string }[]>[
    { name: 'Conventional' },
    { name: 'FHA, VA and USDA' },
    { name: 'Jumbo' },
    { name: 'Non-QM', detail: 'Bank statement, 1099, P&L, DSCR, asset utilization and 1-year full doc' },
  ],

  /**
   * Up to three. The first is shown largest, so lead with the strongest. Use the person's real words, and get
   * their OK first. These come from Rob's daily email (12/29/2026): word for word, trimmed only at the start or end. Empty = placeholder text in preview, no section once live.
   */
  testimonials: <Testimonial[]>[
    {
      quote:
        'I am a mortgage broker/owner, in and out of the business over 30 years, and just completed the hardest loan of my career. If it had not been for Rob, this loan would not have closed.',
      name: 'Adele',
      from: 'Bend, OR',
    },
    {
      quote: 'After trying 4 lenders, Rob rescued this file in record time, conditional approval on a Sunday night. Never have I ever seen this before.',
      name: 'Thiago',
      from: 'Tampa, FL',
    },
    {
      quote:
        'Rob is truly one of the best AEs and partners an LO could ask for. Rob and his team are very communicative, attentive, and proactive to ensure things are not overlooked. He’s experienced and easy to get a hold of. Always a pleasure to work with.',
      name: 'Anh',
      from: 'San Antonio, TX',
    },
  ],

  /** From Rob's LinkedIn profile, December 2026. Newest first. */
  career: [
    { year: '2021', where: 'Mega Capital Funding', what: 'Senior account executive' },
    {
      year: '2009',
      where: 'Account executive for wholesale and correspondent lenders',
      what: 'PRMG, Freedom Mortgage, Florida Capital Bank, HomeBridge, First Guaranty, New Penn Financial, Orion Lending, One American Mortgage',
    },
    { year: '2005', where: 'JPMorgan Chase', what: 'Account executive' },
    { year: '2004', where: 'Bank of America', what: 'Account executive' },
    { year: '1999', where: 'Eagle Home Mortgage', what: 'Loan officer and branch manager' },
    { year: '1989', where: 'Washington Mutual', what: 'Senior loan officer' },
    { year: '1986', where: 'Cascade Savings Bank', what: 'Loan officer' },
  ],
}

export type Testimonial = { quote: string; name: string; from: string }
