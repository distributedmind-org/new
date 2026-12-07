<!-- Moon jellyfish drifting upward behind the 404. Pure SVG + CSS: no images, no JavaScript.
     Still for visitors who ask for reduced motion. Colour roles only. -->
<script>
  const jellies = [
    ['6%', '70%', '58px', '.45', '38s', '-4s', '7s', '2.8s'],
    ['18%', '20%', '92px', '.55', '46s', '-30s', '9s', '3.2s'],
    ['34%', '85%', '40px', '.35', '30s', '-12s', '6s', '2.2s'],
    ['58%', '40%', '70px', '.5', '42s', '-20s', '8s', '2.6s'],
    ['72%', '10%', '110px', '.4', '54s', '-41s', '10s', '3.6s'],
    ['86%', '60%', '52px', '.5', '34s', '-9s', '7.5s', '2.4s'],
    ['48%', '5%', '34px', '.3', '28s', '-22s', '5.5s', '2s'],
    ['92%', '30%', '44px', '.35', '36s', '-27s', '6.5s', '2.5s']
  ];
</script>

<div class="field" aria-hidden="true">
  {#each jellies as [x, top, w, o, dur, delay, sway, pulse]}
    <div class="jf" style="--x: {x}; --top: {top}; --w: {w}; --o: {o}; --dur: {dur}; --delay: {delay}; --sway: {sway}; --pulse: {pulse}">
      <div class="sway">
        <svg viewBox="0 0 60 100" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <g class="bell">
            <path class="dome" d="M6 30C6 14 17 4 30 4S54 14 54 30Q51 33.5 48 30Q45 33.5 42 30Q39 33.5 36 30Q33 33.5 30 30Q27 33.5 24 30Q21 33.5 18 30Q15 33.5 12 30Q9 33.5 6 30Z" />
            <ellipse cx="20" cy="20" rx="4" ry="3.2" /><ellipse cx="30" cy="15.5" rx="4" ry="3.2" /><ellipse cx="40" cy="20" rx="4" ry="3.2" />
          </g>
          <g class="tent">
            <path d="M26 33q-4 14 0 28q3 10-1 20" /><path d="M34 33q4 14 0 28q-3 10 1 20" />
            <path d="M12 32q-2 12 1 26" stroke-width="1" /><path d="M48 32q2 12-1 26" stroke-width="1" />
            <path d="M20 33q-1 18 2 34" stroke-width="1" /><path d="M40 33q1 18-2 34" stroke-width="1" />
          </g>
        </svg>
      </div>
    </div>
  {/each}
</div>

<style>
  .field { position: absolute; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
  .jf { position: absolute; left: var(--x); top: var(--top); width: var(--w); color: var(--fr-accent); opacity: var(--o, .5); animation: rise var(--dur) linear var(--delay) infinite; }
  .sway { animation: sway var(--sway, 7s) ease-in-out infinite; }
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  .bell { transform-box: fill-box; transform-origin: 50% 0; animation: pulse var(--pulse, 2.6s) ease-in-out infinite; }
  .tent { transform-box: fill-box; transform-origin: 50% 0; animation: trail var(--pulse, 2.6s) ease-in-out infinite; }
  .dome { fill: var(--fr-accent-hover); }
  @keyframes rise { 0% { top: 110%; } 100% { top: -30%; } }
  @keyframes sway { 0%, 100% { transform: translateX(-10px) rotate(-5deg); } 50% { transform: translateX(10px) rotate(5deg); } }
  @keyframes pulse { 0%, 100% { transform: scale(1, 1); } 35% { transform: scale(1.1, .82); } }
  @keyframes trail { 0%, 100% { transform: scaleY(1); } 35% { transform: scaleY(.9) translateY(-2px); } }
  @media (prefers-reduced-motion: reduce) { .jf, .sway, .bell, .tent { animation: none !important; } }
</style>
