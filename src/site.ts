/**
 * Everything that might change about Rob lives here.
 * If Rob changes companies: edit `employer`, `loanTypes`, `portalSteps` and `career`. Nothing else.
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

  /** Put a photo in /public and name it here, e.g. 'rob.jpg'. Empty = section lays out without one. */
  photo: '',
  /** Rob's individual NMLS ID, if he has one. Empty = not shown. */
  nmlsId: '',
  /** Mailchimp form "action" URL. Empty = the signup opens a pre-written email to Rob. */
  mailchimpAction: '',

  employer: {
    name: 'Mega Capital Funding',
    legalName: 'Mega Capital Funding, Inc.',
    url: 'https://mcfunding.com/',
    nmls: '303203',
    nmlsUrl: 'https://www.nmlsconsumeraccess.org/',
    approvalUrl: 'https://mcfunding.com/become-a-broker/',
    portalUrl: 'https://mgenius.mcfunding.com',
    address: '26637 Agoura Road, Ste. 100, Calabasas, CA 91302',
  },

  /** No rates, LTVs, FICOs or payments here. Those trigger advertising disclosures and go stale. */
  loanTypes: [
    { name: 'Conventional', when: 'The everyday file. Fannie and Freddie, purchase or refinance.' },
    { name: 'FHA, VA and USDA', when: 'Government loans, and the questions that come with them.' },
    { name: 'Jumbo', when: 'The loan amount outgrew the conforming limit.' },
    { name: 'Bank statement, 1099 and P&L', when: 'Self-employed borrowers whose tax returns don’t tell the whole story.' },
    { name: 'DSCR', when: 'Investors qualifying on the property’s rent instead of their own income.' },
    { name: 'Asset utilization', when: 'Plenty in the bank, not much on a pay stub.' },
  ],

  portalSteps: [
    { name: 'Call me with the scenario', text: 'Tell me about the borrower, the property and the part that worries you. No need to have it all figured out.' },
    { name: 'Get your shop approved', text: 'New to Mega? You’ll need a valid NMLS ID, a current broker license and a company in good standing. I’ll walk you through the package.' },
    { name: 'Upload the file', text: 'It goes in through the broker portal. You’ll see your loan, your processor and your disclosures in one place.' },
    { name: 'Track it to clear to close', text: 'Watch the status in the portal, or call me and ask. I’d rather you called.' },
  ],

  /** From Rob's LinkedIn profile, December 2026. */
  career: [
    { year: '1986', where: 'Cascade Savings Bank', what: 'Loan officer' },
    { year: '1989', where: 'Washington Mutual', what: 'Senior loan officer' },
    { year: '1999', where: 'Eagle Home Mortgage', what: 'Loan officer and branch manager' },
    { year: '2004', where: 'Bank of America, then JPMorgan Chase', what: 'Account executive' },
    { year: '2009', where: 'Wholesale and correspondent lenders', what: 'Oregon and Washington first, then the Southeast' },
    { year: '2021', where: 'Mega Capital Funding', what: 'Senior account executive' },
  ],

  report: [
    { name: 'The headline', text: 'What matters today, in a sentence or two.' },
    { name: 'The bond market', text: 'Which way it’s moving, and where the 10-year is.' },
    { name: 'The rate sheet, marked up', text: 'I read it every morning and highlight the pricing worth your time.', marked: true },
  ],
}
