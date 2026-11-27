export type Question = {
  prompt: string
  choices: string[]
  correct: number
  explanation: string
}
export type Lesson = {
  id: string
  title: string
  text: string
  example: string
  quiz: Question[]
}
const q = (
  prompt: string,
  choices: string[],
  correct: number,
  explanation: string,
): Question => ({ prompt, choices, correct, explanation })
export const lessons: Lesson[] = [
  {
    id: 'stocks',
    title: 'What is a stock?',
    text: 'A share represents a small ownership interest in a company. Its price can rise or fall as expectations change.',
    example:
      'Holding 2 of 100 equal shares represents 2% of a fictional company.',
    quiz: [
      q(
        'A share represents…',
        [
          'A loan repayment',
          'Part ownership of a company',
          'A guaranteed return',
        ],
        1,
        'Shares represent ownership.',
      ),
      q(
        'If a company earns more, must its share price rise?',
        ['Yes', 'No'],
        1,
        'The price also reflects what buyers and sellers already expected.',
      ),
    ],
  },
  {
    id: 'diversification',
    title: 'What is diversification?',
    text: 'Spreading holdings across different assets and industries can reduce exposure to a single setback. Many assets can still fall together.',
    example:
      'A clinic supplier and a bus maker may respond differently to changes in consumer demand.',
    quiz: [
      q(
        'Which portfolio spans more industries?',
        ['Three bus makers', 'One bus maker and one clinic supplier'],
        1,
        'The second portfolio has two distinct industries.',
      ),
      q(
        'Can a diversified portfolio lose value?',
        ['Yes', 'No'],
        0,
        'Broad economic changes can affect several industries at once.',
      ),
    ],
  },
  {
    id: 'risk',
    title: 'Understanding risk and return',
    text: 'Return measures the change in value. Risk includes uncertainty about that change, including possible loss.',
    example:
      'A $100 holding that falls to $95 has a −5% return. A possible further decline is a risk.',
    quiz: [
      q(
        'A possible loss is an example of…',
        ['Risk', 'A guaranteed outcome'],
        0,
        'Risk concerns uncertain future outcomes.',
      ),
      q(
        'A $50 share rises to $55. Its return is…',
        ['5%', '10%', '50%'],
        1,
        'The $5 increase is 10% of the starting $50.',
      ),
    ],
  },
  {
    id: 'volatility',
    title: 'What is volatility?',
    text: 'Volatility describes how widely returns fluctuate. Both upward and downward moves contribute.',
    example: 'Daily changes of +7% and −6% fluctuate more than +1% and −1%.',
    quiz: [
      q(
        'Which series varies more?',
        ['+1%, −1%', '+8%, −7%'],
        1,
        'The second series has a wider spread.',
      ),
      q(
        'Does volatility measure only losses?',
        ['Yes', 'No'],
        1,
        'Gains as well as losses affect the spread of returns.',
      ),
    ],
  },
  {
    id: 'inflation',
    title: 'What is inflation?',
    text: 'Inflation is a rise in the general price level over time. The same amount of money can then buy less.',
    example: 'If a basket rises from $20 to $21, buying it costs 5% more.',
    quiz: [
      q(
        'When prices generally rise and cash stays fixed, purchasing power…',
        ['Falls', 'Rises'],
        0,
        'The same cash buys fewer goods.',
      ),
      q(
        'One item becomes more expensive. Does that establish economy-wide inflation?',
        ['Yes', 'No'],
        1,
        'Inflation concerns a broad collection of prices.',
      ),
    ],
  },
  {
    id: 'bonds',
    title: 'What are bonds?',
    text: 'A bond is a loan to an issuer. Its terms set out repayment and any interest. Issuers may fail to repay.',
    example:
      'A fictional town borrows $100 and promises $3 of annual interest until maturity.',
    quiz: [
      q(
        'A bondholder generally acts as…',
        ['An owner', 'A lender'],
        1,
        'The issuer borrows from the bondholder.',
      ),
      q(
        'What is default risk?',
        ['The issuer may miss a payment', 'The bond has a maturity date'],
        0,
        'Default means failing to meet a promised payment.',
      ),
    ],
  },
  {
    id: 'liquidity',
    title: 'What is liquidity?',
    text: 'Liquidity describes how easily an asset can be exchanged for cash without a large change in price.',
    example:
      'A rare item with only one potential buyer may take a long time to sell at the expected price.',
    quiz: [
      q(
        'Which is generally easier to spend immediately?',
        ['Cash', 'A rare collectible'],
        0,
        'Cash is directly available for payment.',
      ),
      q(
        'Few potential buyers can make a sale…',
        ['Easier', 'Harder'],
        1,
        'Finding a buyer at the expected price may take time.',
      ),
    ],
  },
  {
    id: 'benchmark',
    title: 'What is a benchmark?',
    text: 'A benchmark provides a consistent reference for comparing outcomes over the same period.',
    example:
      'InvestIQ’s reference buys equal starting amounts of NovaTech, MediCore and GreenGrid, then holds them.',
    quiz: [
      q(
        'A fair comparison uses…',
        ['The same dates', 'Different dates chosen afterwards'],
        0,
        'A shared period keeps the comparison meaningful.',
      ),
      q(
        'Does beating a benchmark prove a decision was well researched?',
        ['Yes', 'No'],
        1,
        'The outcome alone does not reveal the research process.',
      ),
    ],
  },
  {
    id: 'concentration',
    title: 'Why concentration matters',
    text: 'When one holding accounts for a large share of invested assets, its price has a larger effect on the invested portfolio.',
    example:
      'If one company is 80% of invested assets, a 10% decline in that company alone reduces their value by 8%.',
    quiz: [
      q(
        'Which holding has more influence, other things equal?',
        ['A 5% position', 'An 80% position'],
        1,
        'A larger weight contributes more to overall changes.',
      ),
      q(
        'Can several companies share one industry risk?',
        ['Yes', 'No'],
        0,
        'Companies in the same industry can depend on similar customers or inputs.',
      ),
    ],
  },
  {
    id: 'research',
    title: 'How to research a company',
    text: 'Identify how a company earns money, check the evidence and record an alternative explanation. Review what could make your expectation wrong.',
    example:
      'For GreenGrid, compare contract revenue with repair costs before writing an expectation.',
    quiz: [
      q(
        'Which note identifies evidence?',
        ['I just like it', 'The profile shows long-term power contracts'],
        1,
        'The note points to information that can be revisited.',
      ),
      q(
        'What makes reasoning easier to review?',
        ['Record a risk and an alternative', 'Keep only the final price'],
        0,
        'These details let you compare expectations with later evidence.',
      ),
    ],
  },
]
export const assessmentLessons = [
  'stocks',
  'diversification',
  'risk',
  'inflation',
  'bonds',
  'benchmark',
].map((id) => lessons.find((l) => l.id === id)!)
