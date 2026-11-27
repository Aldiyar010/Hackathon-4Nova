import { useId, type CSSProperties } from 'react'

type Era = 'us' | 'post' | 'now'
type SceneProps = { era: Era; hatch: string }
const paper = 'var(--plate-paper)'
const light = 'var(--plate-light)'
const ink = 'var(--plate-ink)'
const middle = 'var(--plate-middle)'
const accent = 'var(--plate-accent)'
const palettes = {
  us: ['#ede2c7', '#faf0ce', '#39362d', '#9c9274', '#76674c'],
  post: ['#e4d9bb', '#f5eedc', '#323b35', '#a8ad93', '#914e3d'],
  now: ['#102536', '#85e0d4', '#254455', '#356173', '#5bd9ed'],
}
const range = (count: number) => Array.from({ length: count }, (_, i) => i)
function Windows({
  x,
  y,
  cols,
  rows,
  dx = 16,
  dy = 15,
}: {
  x: number
  y: number
  cols: number
  rows: number
  dx?: number
  dy?: number
}) {
  return (
    <g fill={light} stroke="none">
      {range(rows).flatMap((row) =>
        range(cols).map((col) => (
          <path
            key={row + '-' + col}
            d={`M${x + col * dx} ${y + row * dy}h${dx - 6}v${dy - 6}h-${dx - 6}z`}
          />
        )),
      )}
    </g>
  )
}
function Street({ era }: { era: Era }) {
  const modern = era === 'now'
  return (
    <g fill={middle} stroke={paper} strokeWidth="1.4" opacity=".65">
      {range(17).map((i) => {
        const x = i * 40 - 16
        const h = 16 + ((i * 37) % (modern ? 87 : 41))
        return (
          <g key={i}>
            <rect x={x} y={160 - h} width={37} height={h} />
            {modern ? (
              <path
                d={`M${x + 6} 160V${166 - h}m11 0v${h - 6}m11 0V${166 - h}`}
              />
            ) : (
              <path d={`M${x + 5} ${158 - h}l12 -7 17 7`} />
            )}
          </g>
        )
      })}
    </g>
  )
}
function Person({
  x,
  y,
  s = 1,
  hat = false,
}: {
  x: number
  y: number
  s?: number
  hat?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={ink} stroke="none">
      <circle cy="-26" r="4" />
      <path d="M-3 -21q-5 5 -6 14l4 1 2 -8 -1 8 -3 13h4l3 -10 1 10h4l-1 -14 1 -10 3 8 2 -2 -4 -11z" />
      {hat && <path d="M-7 -28h4v-4h6v4h4v1h-14z" />}
    </g>
  )
}
function Factory({ era, hatch }: SceneProps) {
  const modern = era === 'now'
  return (
    <>
      <Street era={era} />
      <g stroke={ink} strokeWidth="2.2" fill={middle}>
        {[114, 157, 201].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 6} 151l4 -${80 + i * 9}h9l5 ${80 + i * 9}z`} />
            <path d={`M${x - 3} ${71 - i * 9}h12v6h-12z`} fill={accent} />
            <path
              d={`M${x + 2} ${64 - i * 9}q-2 -12 13 -16t28 -12`}
              fill="none"
              stroke={middle}
              opacity=".75"
              strokeWidth="5"
            />
          </g>
        ))}
        <path d="M50 186v-40l59 -28v23l53 -25v23l54 -25v72z" fill={hatch} />
        <path d="M222 186v-58l84 -30 41 11v77z" fill={middle} />
        <path d="M223 128l83 -29v87h-83z" fill={ink} />
        <Windows x={235} y={139} rows={2} cols={4} dx={16} />
        <path d="M314 112l24 6v9l-24 -5z" fill={light} />
        {range(7).map((i) => (
          <path key={i} d={`M${61 + i * 22} 152h12v20h-12z`} fill={paper} />
        ))}
        {modern ? (
          <g transform="translate(365 54)">
            <path d="M-8 131h124v-12H-8z" fill={ink} />
            <path
              d="M12 119L38 71l-25 -43 34 -17 14 12 -26 17 25 32 -21 47z"
              fill={accent}
            />
            <circle cx="47" cy="72" r="11" fill={paper} />
            <path d="M61 22l20 10 -4 7 -20 -10z" />
            <path d="M78 38l6 6 5 -8m-10 -1 9 -4 5 2" fill="none" />
          </g>
        ) : (
          <g>
            <path d="M366 186v-48l54 -15 68 15v48z" fill={middle} />
            <path d="M369 139h117v7H369z" fill={accent} />
            <path d="M397 186v-38h64v38z" fill={hatch} />
            {range(6).map((i) => (
              <path key={i} d={`M400 ${151 + i * 6}h58`} />
            ))}
          </g>
        )}
        <path d="M20 188h556m-548 5h426" fill="none" />
      </g>
      <Person x={511} y={180} s={0.8} hat={era === 'us'} />
    </>
  )
}
function Bank({ era, hatch }: SceneProps) {
  const modern = era === 'now'
  return (
    <>
      <Street era={era} />
      <g fill={hatch} stroke={ink} strokeWidth="2.3">
        {modern ? (
          <>
            <path d="M85 175V65l111 -30 97 39v101z" fill={middle} />
            <path d="M85 65l111 -30v140H85z" fill={ink} />
            {range(6).map((i) => (
              <g key={i} stroke={accent} strokeWidth="1.5">
                <path d={`M${95 + i * 18} ${66 - i * 5}v${105 + i * 5}`} />
                <path d={`M206 ${50 + i * 20}l76 ${28 - i * 5}`} />
              </g>
            ))}
          </>
        ) : (
          <>
            <path d="M79 81l106 -49 114 47v7H79z" fill={middle} />
            <path d="M97 77l88 -36 88 36z" fill={hatch} />
            <circle cx="185" cy="62" r="9" fill={paper} />
            <path d="M77 87h224v10H77z" fill={ink} />
            <path d="M94 100h192v72H94z" fill={middle} />
            {[105, 144, 190, 235, 268].map((x) => (
              <g key={x}>
                <path
                  d={`M${x - 6} 100h16v6h-2v56h3v7h-18v-7h3v-56h-2z`}
                  fill={paper}
                />
                <path d={`M${x + 2} 108v52`} strokeWidth="1" />
              </g>
            ))}
            <path d="M165 168v-37q9 -17 17 0v37z" fill={ink} />
          </>
        )}
        <path d="M65 188h251v-6H72v-6h236v-5H84v5" fill={light} />
        <path d="M26 190h527" fill="none" />
        {era === 'post' && (
          <g>
            <path d="M397 178v-37h49v37z" fill={hatch} />
            <path d="M390 141h62l-8 -9h-46z" fill={accent} />
          </g>
        )}
      </g>
      {[333, 355, 379, 406, 438, 461, 486].map((x, i) => (
        <Person
          key={x}
          x={x}
          y={183 + (i % 3)}
          s={0.64 + (i % 3) * 0.08}
          hat={era === 'us' && i % 2 === 0}
        />
      ))}
    </>
  )
}
function Energy({ era, hatch }: SceneProps) {
  return (
    <>
      <path
        d="M0 164q73 -35 159 -9t161 -10t144 -17t136 19v43H0z"
        fill={middle}
      />
      <g stroke={ink} strokeWidth="2.2" fill="none">
        {[
          { x: 180, y: 36, s: 1.08 },
          { x: 346, y: 78, s: 0.7 },
          { x: 449, y: 100, s: 0.49 },
        ].map(({ x, y, s }) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path
              d="M0 0l-8 26 -2 33 -7 38 -13 42h8l22 -66 22 66h8L15 94 9 59 7 24z"
              fill={hatch}
            />
            <path d="M-7 22l-32 12 2 4h73l2 -4 -32 -12m-18 22 -44 15 2 4h104l2 -4 -46 -15M-18 96l30 -21m-32 31 36 -13m-36 25 39 -15" />
            {[-48, -37, 37, 48].map((a, i) => (
              <path
                key={a}
                d={`M${a} ${i === 0 || i === 3 ? 62 : 38}v7`}
                strokeWidth="4"
              />
            ))}
          </g>
        ))}
        <path
          d="M0 22q73 56 140 54 111 77 181 32 66 46 110 10 101 32 169 2M0 48q88 67 128 57 102 63 185 22 70 25 113 1 79 27 174 10"
          stroke={accent}
        />
        {era === 'now' ? (
          <g fill={hatch}>
            <path d="M39 180l25 -23h69l-16 23zM55 169h67m-45 -12 -14 22m38 -22 -14 23" />
            <path d="M58 182v9m47 -10v10" />
          </g>
        ) : (
          <g fill={hatch}>
            <path d="M31 184v-30l43 -22 40 19v34z" />
            <Windows x={45} y={156} rows={1} cols={3} />
          </g>
        )}
        <path d="M15 188h576" />
      </g>
    </>
  )
}
function Technology({ era, hatch }: SceneProps) {
  return (
    <g stroke={ink} strokeWidth="2.5" fill={middle}>
      {era === 'now' ? (
        <>
          <path d="M145 174l139 -87 152 47 -135 63z" fill={ink} />
          <path d="M212 137l74 -39 83 26 -74 42z" fill={middle} />
          <path d="M235 135l53 -29 58 19 -52 29z" fill={accent} />
          {range(10).map((i) => (
            <g key={i} fill="none" stroke={accent} strokeWidth="1.6">
              <path d={`M${203 + i * 9} ${140 + i * 3}l-39 20h-38l-29 16`} />
              <path d={`M${284 + i * 10} ${86 + i * 3}l34 -18h35l20 -13`} />
            </g>
          ))}
          <path
            d="M160 44v38l45 16m197 47h62l40 -22m-33 -13h52"
            fill="none"
            stroke={middle}
          />
          <circle cx="160" cy="42" r="5" fill={accent} />
          <circle cx="527" cy="108" r="6" fill={accent} />
        </>
      ) : era === 'post' ? (
        <>
          <path d="M153 157l12 -98 124 -11 27 10 -5 96 -23 14z" fill={hatch} />
          <path d="M174 69l98 -8 -4 79 -100 7z" fill={ink} />
          <path d="M183 81l77 -7 -4 55 -76 6z" fill={accent} />
          {range(5).map((i) => (
            <path
              key={i}
              d={`M190 ${88 + i * 9}l${30 + ((i * 19) % 29)} -3`}
              stroke={paper}
              strokeWidth="2"
            />
          ))}
          <path d="M184 169l55 -4 10 10 -76 5z" fill={ink} />
          <path d="M310 167l6 -52 66 -7 9 69 -79 6z" fill={hatch} />
          <path d="M326 128l41 -3v6l-41 3zm-1 15 42 -3v5l-42 3z" fill={ink} />
          <circle cx="328" cy="163" r="3" fill={accent} />
          <path d="M114 188l94 -10 94 6 -26 13 -167 3z" fill={light} />
          {range(7).map((i) => (
            <path key={i} d={`M${151 + i * 15} 186l-9 5`} />
          ))}
        </>
      ) : (
        <>
          <path d="M92 169l149 -28 152 19 -146 41 -155 -17z" fill={hatch} />
          <path d="M121 164l135 -29 104 14 -128 34z" fill={middle} />
          <path d="M198 147l38 -55 21 -4 -27 61z" fill={accent} />
          <path d="M196 142l43 -54 85 8 2 7 -77 -5 -35 49z" fill={light} />
          <ellipse cx="331" cy="99" rx="19" ry="8" fill={ink} />
          <circle cx="206" cy="144" r="6" fill={ink} />
          {[149, 175].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={149} rx="12" ry="5" fill={ink} />
              <rect x={x - 8} y="113" width="16" height="35" fill={hatch} />
              {range(6).map((i) => (
                <path key={i} d={`M${x - 10} ${117 + i * 5}l19 -4`} />
              ))}
            </g>
          ))}
          <path d="M339 150q43 -61 85 -26t90 -14" fill="none" />
          <path d="M384 64h71m-61 9h44m-57 9h96" fill="none" stroke={middle} />
        </>
      )}
      <path d="M30 204h533" fill="none" stroke={middle} />
    </g>
  )
}
function Transport({ era, hatch }: SceneProps) {
  return (
    <>
      <Street era={era} />
      <g stroke={ink} strokeWidth="2.2" fill={middle}>
        {era === 'us' ? (
          <>
            <path d="M114 153v-49h57v19h83q26 0 26 23v15H110z" fill={ink} />
            <path d="M119 99h55v7h-55z" fill={accent} />
            <path d="M124 111h22v21h-22z" fill={light} />
            <path d="M239 124l-4 -28h18l-4 28z" fill={ink} />
            <path d="M222 123q5 -18 11 0z" />
            <path
              d="M229 90q12 -14 39 -17t55 -21"
              stroke={middle}
              opacity=".65"
              strokeWidth="10"
              fill="none"
            />
            <path d="M269 154l28 20h-35z" fill={hatch} />
            <path d="M49 137l13 -13h38l10 13v24H49z" fill={hatch} />
            <path d="M109 158h154" stroke={accent} strokeWidth="4" />
            {[130, 158, 187, 217, 245].map((x) => (
              <g key={x}>
                <circle cx={x} cy="166" r="12" fill={ink} />
                <circle cx={x} cy="166" r="7" fill={hatch} />
              </g>
            ))}
            <path d="M132 168l61 -2 56 2" stroke={accent} strokeWidth="4" />
            <path d="M336 158v-34l15 -9h123v43z" fill={hatch} />
            <Windows x={350} y={125} rows={1} cols={7} />
          </>
        ) : (
          <>
            <path
              d={
                era === 'post'
                  ? 'M64 160v-42l13 -11h288l24 12 10 39z'
                  : 'M55 159v-32q0 -14 25 -15h270q48 0 84 48z'
              }
              fill={hatch}
            />
            <path d="M65 142h320l14 11H65z" fill={accent} />
            <Windows x={82} y={121} rows={1} cols={14} dx={19} />
            <path d="M352 117l19 3 15 15h-35z" fill={ink} />
            {[92, 135, 246, 290, 348, 379].map((x) => (
              <circle key={x} cx={x} cy="163" r="9" fill={ink} />
            ))}
            {era === 'post' && (
              <path d="M181 106l13 -15 24 9 -11 6m-15 -16h34" fill="none" />
            )}
            <path d="M40 90l457 -15" fill="none" stroke={middle} />
          </>
        )}
        <path d="M20 180l560 -7m-558 16 561 -8" fill="none" />
        {range(26).map((i) => (
          <path
            key={i}
            d={`M${i * 23} ${192 - i * 0.3}l18 -13`}
            stroke={middle}
          />
        ))}
        <path d="M485 174v-77m-9 0h19l-1 -22h-17z" fill={ink} />
        <circle cx="485" cy="84" r="4" fill={light} />
      </g>
    </>
  )
}
function Trade({ era, hatch }: SceneProps) {
  return (
    <>
      <Street era={era} />
      <g stroke={ink} strokeWidth="2.2">
        {[142, 365].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i * 8})`} fill={hatch}>
            <path d="M-11 158L-2 60h7l9 98z" />
            <path d="M0 60l-41 4 4 -8 135 -21 1 6z" fill={middle} />
            <path d="M4 54l-4 -18 -29 19m29 -19 80 -1M-5 95l13 10 -15 13 16 12" />
            <path d="M88 43v49m5 -49v50" fill="none" strokeWidth="1" />
            <path d="M90 94l-14 10h27z" fill="none" />
            <rect x="74" y="105" width="31" height="17" fill={accent} />
          </g>
        ))}
        <path d="M37 163h92v-12h170l-3 12h149l40 -8 -25 29H76z" fill={ink} />
        <path d="M53 168l58 8h339" fill="none" stroke={accent} />
        <path d="M105 152v-22h38v-12h21v34z" fill={paper} />
        <path d="M124 121v-18h12v26" fill={accent} />
        <Windows x={110} y={136} rows={1} cols={3} dx={14} />
        {era === 'us' ? (
          <g fill={hatch}>
            <path d="M202 149v-14l16 -8 17 8v14zm38 0v-16l15 -11 20 10v17z" />
            <path d="M194 151v-16l19 14m47 -21 9 18" />
          </g>
        ) : (
          <g>
            {range(8).map((i) => (
              <rect
                key={i}
                x={202 + (i % 4) * 30}
                y={127 + Math.floor(i / 4) * 13}
                width="28"
                height="12"
                fill={i % 3 ? middle : accent}
              />
            ))}
          </g>
        )}
        <g fill="none" stroke={middle}>
          {range(6).map((i) => (
            <path key={i} d={`M${i * 100 + 2} 195q15 -4 34 0t44 0`} />
          ))}
        </g>
      </g>
    </>
  )
}
function Agriculture({ era, hatch }: SceneProps) {
  return (
    <>
      <path
        d="M0 136q82 -29 175 -3t167 -9q100 -30 258 12v76H0z"
        fill={middle}
      />
      <g stroke={ink} strokeWidth="2" fill={hatch}>
        <path d="M54 143v-42l36 -29 40 29v42z" fill={accent} />
        <path d="M47 105l44 -38 46 36 -6 5 -40 -29 -39 30z" fill={ink} />
        <path d="M72 142v-29h38v29zm0 -28 38 28m-37 0 37 -28" fill={hatch} />
        <path d="M145 138V87q10 -28 23 0v54z" fill={light} />
        <path d="M143 89h28m-24 12h21m-22 14h21" fill="none" />
        <path d="M0 194q122 -31 253 -36l64 -15q-191 6 -317 34z" fill={light} />
        {range(6).map((i) => (
          <path
            key={i}
            d={`M${35 + i * 92} 206q${12 - i * 12} -24 ${231 - i * 39} -57`}
            fill="none"
          />
        ))}
        <g transform="translate(314 114)">
          <path
            d="M-15 29l10 -21h32l9 -20h28l4 17h16l6 17 -4 8z"
            fill={accent}
          />
          <path d="M33 2l9 -12h18l1 14z" fill={light} />
          {era === 'now' && <path d="M-32 23l42 -11 -3 8 -44 15z" fill={ink} />}
          <circle cx="4" cy="26" r="10" fill={ink} />
          <circle cx="58" cy="26" r="17" fill={ink} />
          <circle cx="58" cy="26" r="8" fill={hatch} />
        </g>
        {[436, 457, 482, 503, 532].map((x, i) => (
          <g
            key={x}
            transform={`translate(${x} ${191 + (i % 2) * 6}) rotate(${i * 5 - 9})`}
            fill={light}
            strokeWidth="1.4"
          >
            <path d="M0 0v-49" />
            {[0, 1, 2].map((j) => (
              <g key={j}>
                <path
                  d={`M0 ${-23 - j * 7}q-10 -1 -10 -11 7 2 10 11m0 0q10 -3 9 -13 -7 2 -9 13`}
                />
              </g>
            ))}
          </g>
        ))}
      </g>
    </>
  )
}
function Media({ era, hatch }: SceneProps) {
  return (
    <g stroke={ink} strokeWidth="2.2">
      {era === 'us' ? (
        <>
          <path d="M105 177v-65q0 -51 57 -54h62q52 4 52 55v64z" fill={hatch} />
          <path d="M116 169v-55q0 -39 41 -44h69q35 4 38 45v54z" fill={middle} />
          <path d="M131 133v-22q5 -26 30 -28h57q27 4 29 30v20z" fill={ink} />
          {range(9).map((i) => (
            <path
              key={i}
              d={`M${142 + i * 11} 90v42`}
              stroke={light}
              strokeWidth="3"
            />
          ))}
          <path d="M153 148q38 -16 76 0l-4 11h-68z" fill={light} />
          <path d="M191 145l5 10" stroke={accent} />
          {[137, 244].map((x) => (
            <circle cx={x} cy="154" r="8" fill={ink} />
          ))}
        </>
      ) : era === 'post' ? (
        <>
          <path d="M91 172l24 -51 31 -13h96l25 21 14 47z" fill={hatch} />
          <path d="M143 125l-9 -60 86 -7 15 62z" fill={light} />
          {range(5).map((i) => (
            <path
              key={i}
              d={`M150 ${73 + i * 8}l${47 - i * 3} -3`}
              stroke={middle}
            />
          ))}
          <path d="M111 155l17 -25h42l-11 26z" fill={ink} />
          <path d="M190 146l36 -6 11 9 -36 5z" fill={accent} />
          <path d="M137 169l93 -3 17 20 -98 6z" fill={light} />
        </>
      ) : (
        <>
          <path d="M109 157l1 -86 145 -13 8 94z" fill={hatch} />
          <path d="M120 81l126 -12 5 71 -129 7z" fill={ink} />
          <path d="M135 94l56 -5v25l-55 4z" fill={accent} />
          {range(4).map((i) => (
            <path key={i} d={`M199 ${88 + i * 8}l35 -3`} stroke={light} />
          ))}
          <path d="M98 173l16 -14 151 -8 25 14z" fill={middle} />
        </>
      )}
      <path d="M307 171l72 -99 103 18 -68 98z" fill={hatch} />
      <path d="M299 165l75 -105 104 20 -72 101z" fill={light} />
      <path d="M367 83l8 -11 77 15 -6 10z" fill={accent} />
      <path d="M340 123l19 -27 36 8 -18 25z" fill={hatch} />
      {range(5).map((i) => (
        <path
          key={i}
          d={`M${403 - i * 5} ${105 + i * 7}l27 5m-80 3 26 6`}
          stroke={middle}
        />
      ))}
      <path d="M57 197h486" fill="none" stroke={middle} />
    </g>
  )
}
const scenes = {
  industry: [Factory, 'Заводские корпуса и цеха'],
  bank: [Bank, 'Люди у входа в банк'],
  energy: [Energy, 'Линии электропередачи'],
  technology: [Technology, 'Оборудование для обработки информации'],
  transport: [Transport, 'Железнодорожный состав'],
  trade: [Trade, 'Погрузка товаров в порту'],
  agriculture: [Agriculture, 'Поля и сельскохозяйственная техника'],
  media: [Media, 'Выпуск новостей и средства связи'],
} as const

export function EventArt({ era, theme }: { era: Era; theme: string }) {
  const id = useId().replace(/[^\w-]/g, '')
  const [bg, highlight, dark, mid, accentColor] = palettes[era]
  const [Scene, description] =
    scenes[
      Object.hasOwn(scenes, theme) ? (theme as keyof typeof scenes) : 'industry'
    ]
  const hatch = `url(#${id}-hatch)`
  const style = {
    '--plate-paper': bg,
    '--plate-light': highlight,
    '--plate-ink': dark,
    '--plate-middle': mid,
    '--plate-accent': accentColor,
    width: '100%',
    height: 'auto',
    display: 'block',
    background: bg,
  } as CSSProperties
  return (
    <svg
      className={`event-art plate-${era}`}
      viewBox="0 0 600 224"
      style={style}
      role="img"
      aria-label={description}
    >
      <defs>
        <pattern
          id={id + '-hatch'}
          width={era === 'now' ? 7 : 5}
          height={era === 'now' ? 7 : 5}
          patternUnits="userSpaceOnUse"
        >
          <rect width="9" height="9" fill={paper} />
          <path
            d={
              era === 'post'
                ? 'M0 1h6'
                : era === 'us'
                  ? 'M-1 2l3 -3m-2 6 6 -6m-2 7 3 -3'
                  : 'M0 0h7v7'
            }
            stroke={middle}
            strokeWidth="1.2"
          />
        </pattern>
        <pattern
          id={id + '-sky'}
          width={era === 'now' ? 28 : 6}
          height={era === 'now' ? 28 : 6}
          patternUnits="userSpaceOnUse"
        >
          {era === 'now' ? (
            <path d="M0 28V0h28" stroke={middle} fill="none" />
          ) : (
            <circle cx="1" cy="1" r={era === 'us' ? 0.8 : 0.6} fill={middle} />
          )}
        </pattern>
      </defs>
      <rect width="600" height="224" fill={paper} />
      <rect
        width="600"
        height="224"
        fill={`url(#${id}-sky)`}
        opacity={era === 'now' ? 0.7 : 0.55}
      />
      <circle
        cx={theme === 'bank' ? 421 : 452}
        cy="75"
        r="39"
        fill={era === 'now' ? middle : light}
        stroke={middle}
        strokeWidth=".8"
        opacity=".7"
      />
      {era !== 'now' && (
        <g stroke={middle} opacity=".65" fill="none" strokeWidth="1.2">
          <path d="M30 61h46q11 -10 24 -4h27m-86 9h52m246 -31h32q10 -6 23 -4l17 1m56 70h37q8 -7 17 -5h27" />
        </g>
      )}
      <Scene era={era} hatch={hatch} />
      <g stroke={ink} opacity=".65" strokeWidth="1" fill="none">
        <path d="M12 26V12h15m546 0h15v14m0 172v14h-15m-546 0H12v-14" />
      </g>
    </svg>
  )
}
