export type Risk = 'Low' | 'Moderate' | 'High'
export type Company = {
  id: string
  name: string
  industry: string
  risk: Risk
  base: number
  color: string
  business: string
  downside: string
  growth: number
  margin: number
  debt: number
}
const rows: [
  string,
  string,
  string,
  Risk,
  number,
  string,
  string,
  string,
  number,
  number,
  number,
][] = [
  [
    'NOVA',
    'NovaTech',
    'Technology',
    'High',
    82,
    '#418d76',
    'Designs processors for schools and small businesses. Income comes from hardware orders and licensing.',
    'A delayed chip launch could reduce orders.',
    16,
    12,
    0.4,
  ],
  [
    'MEDI',
    'MediCore',
    'Healthcare',
    'Low',
    64,
    '#8b9edb',
    'Supplies diagnostic equipment to regional clinics under multi-year service contracts.',
    'Hospital budget cuts could delay new contracts.',
    6,
    9,
    0.5,
  ],
  [
    'GRID',
    'GreenGrid',
    'Renewable energy',
    'Moderate',
    48,
    '#a2cb62',
    'Operates wind farms and sells electricity under long-term agreements.',
    'Repair costs and variable output can reduce margins.',
    12,
    8,
    1.1,
  ],
  [
    'AERO',
    'AeroLink',
    'Aerospace',
    'High',
    111,
    '#c69364',
    'Builds navigation equipment for aircraft manufacturers.',
    'Approval delays can postpone delivery and payment.',
    9,
    6,
    0.8,
  ],
  [
    'TERR',
    'TerraFoods',
    'Agriculture',
    'Low',
    36,
    '#6aab8d',
    'Processes grains and sells packaged food to regional retailers.',
    'Poor harvests can increase input costs.',
    4,
    5,
    0.6,
  ],
  [
    'FINO',
    'Finora',
    'Financial services',
    'Moderate',
    58,
    '#8d80bd',
    'Provides payment processing and lending services to small firms.',
    'Loan defaults can rise in a slowdown.',
    7,
    14,
    1.4,
  ],
  [
    'URBN',
    'UrbanBuild',
    'Construction',
    'High',
    43,
    '#cf966e',
    'Builds housing and earns revenue as construction milestones are met.',
    'Higher borrowing costs can postpone building projects.',
    5,
    4,
    1.5,
  ],
  [
    'AQUA',
    'AquaPure',
    'Water technology',
    'Low',
    53,
    '#5baab6',
    'Sells water filters and maintenance contracts to local utilities.',
    'Municipal purchasing schedules can shift.',
    6,
    10,
    0.4,
  ],
  [
    'AUTO',
    'AutoNova',
    'Transportation',
    'Moderate',
    71,
    '#7399ad',
    'Assembles electric buses and supplies spare parts to fleet operators.',
    'Battery shortages can increase costs.',
    8,
    5,
    1.0,
  ],
  [
    'CYBR',
    'CyberShield',
    'Cybersecurity',
    'High',
    86,
    '#9b84c2',
    'Sells subscriptions for defensive software and staff training.',
    'Customer renewals depend on service reliability.',
    18,
    11,
    0.3,
  ],
  [
    'BIO',
    'BioNova',
    'Biotechnology',
    'High',
    39,
    '#b87fa5',
    'Develops diagnostic tests and licenses laboratory research tools.',
    'Product approvals and research schedules are uncertain.',
    13,
    -3,
    0.7,
  ],
  [
    'CLDW',
    'CloudWorks',
    'Software',
    'Moderate',
    74,
    '#6a9bcc',
    'Hosts business software for a recurring subscription fee.',
    'Hosting costs and competition can reduce margins.',
    14,
    13,
    0.2,
  ],
]
export const companies: Company[] = rows.map(
  ([
    id,
    name,
    industry,
    risk,
    base,
    color,
    business,
    downside,
    growth,
    margin,
    debt,
  ]) => ({
    id,
    name,
    industry,
    risk,
    base,
    color,
    business,
    downside,
    growth,
    margin,
    debt,
  }),
)
export const byId = Object.fromEntries(
  companies.map((c) => [c.id, c]),
) as Record<string, Company>
export type MarketEvent = {
  id: string
  day: number
  title: string
  type: string
  text: string
  context: string
  impacts: Record<string, number>
}
export const events: MarketEvent[] = [
  {
    id: 'chips',
    day: 3,
    title: 'A breakthrough in chip design',
    type: 'Technology breakthrough',
    text: 'A new processor design lowers production costs for selected technology firms.',
    context:
      'A change in production costs can affect margins differently for suppliers and customers.',
    impacts: { NOVA: 5.8, CLDW: 2.2, CYBR: 1.4 },
  },
  {
    id: 'demand',
    day: 6,
    title: 'Consumer demand slows',
    type: 'Economic slowdown',
    text: 'A fictional regional survey reports fewer new orders for homes and vehicles.',
    context:
      'Demand for everyday essentials can behave differently from demand for large purchases.',
    impacts: { URBN: -4.5, AUTO: -3.2, TERR: 1.2, MEDI: 0.9 },
  },
  {
    id: 'rates',
    day: 9,
    title: 'Interest rates shift',
    type: 'Interest rate change',
    text: 'The scenario central bank raises borrowing rates. Construction finance becomes more expensive.',
    context:
      'Compare a lender’s income with a borrower’s costs before interpreting a rate change.',
    impacts: { FINO: 2.4, URBN: -4, GRID: -1.8 },
  },
  {
    id: 'review',
    day: 12,
    title: 'A supplier faces scrutiny',
    type: 'Corporate controversy',
    text: 'An internal review at AeroLink delays shipments while a supplier contract is investigated.',
    context:
      'Company-specific news can move one holding independently of the broader market.',
    impacts: { AERO: -7.5, AUTO: -1 },
  },
]
export const eventOn = (day: number) => events.find((e) => e.day === day)
export const days = 14
// Basis-point movements are fixed scenario inputs. Event effects apply once, on the event day.
const movement = [
  0, 125, 60, -85, 170, 35, 145, -60, 90, -110, 115, 45, -55, 90,
]
export const priceHistory = Object.fromEntries(
  companies.map((c, i) => {
    let cents = c.base * 100
    return [
      c.id,
      movement.map((v, d) => {
        if (d)
          cents = Math.round(
            cents *
              (1 +
                (v * (0.65 + (i % 4) * 0.21) + ((i * 17 + d * 13) % 61) - 30) /
                  10000 +
                (eventOn(d + 1)?.impacts[c.id] ?? 0) / 100),
          )
        return cents
      }),
    ]
  }),
) as Record<string, number[]>
export const quote = (id: string, day: number) => priceHistory[id][day - 1]
export const dailyChange = (id: string, day: number) =>
  day === 1 ? 0 : (quote(id, day) / quote(id, day - 1) - 1) * 100
// Three equal opening allocations, fractional shares, buy and hold.
export const benchmark = (day: number) =>
  Math.round(
    (1000000 *
      ['NOVA', 'MEDI', 'GRID'].reduce(
        (s, id) => s + quote(id, day) / quote(id, 1),
        0,
      )) /
      3,
  )
