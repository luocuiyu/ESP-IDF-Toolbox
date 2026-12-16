<script setup lang="ts">
defineProps<{ target: string }>();
</script>

<template>
  <svg class="board-art" viewBox="0 0 320 158" aria-hidden="true" fill="none">
    <defs>
      <linearGradient id="shield" x2=".85" y2="1">
        <stop stop-color="#d8e5e9"/><stop offset=".32" stop-color="#fbfdfd"/>
        <stop offset=".65" stop-color="#c5d4d9"/><stop offset="1" stop-color="#a2b6c1"/>
      </linearGradient>
      <linearGradient id="pcb" x2="1" y2=".85">
        <stop stop-color="#295366"/><stop offset="1" stop-color="#102938"/>
      </linearGradient>
      <pattern id="pins" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="5" r="3" fill="#edc488"/><circle cx="5" cy="5" r="1.6" fill="#0e2230"/>
      </pattern>
      <pattern id="pads" width="6" height="5" patternUnits="userSpaceOnUse">
        <path d="M1 0h3v4H1z" fill="#e6ba7a"/>
      </pattern>
    </defs>
    <g stroke="#62b8b0" stroke-width="1.1" opacity=".63">
      <g v-for="n in 2" :key="n" :transform="n === 2 ? 'translate(0 158) scale(1 -1)' : ''">
        <path d="M0 65h52l24 -24h55l30 -30h49l32 -32M56 0l29 29h46l30 -30M32 42h15l24 -24h42l22 -22M206 31h67l28 -28h20M222 42h62l15 -15h25M230 55h90M264 67h56" />
        <circle v-for="x in [32,113,161,273,299]" :key="x" :cx="x" :cy="x===32?42:x===113?18:x===161?11:x===273?31:27" r="2.7" fill="#e9faf7"/>
      </g>
    </g>
    <g transform="translate(79 29)">
      <rect y="4" width="200" height="100" rx="8" fill="#081e29"/>
      <rect width="200" height="100" rx="8" fill="url(#pcb)" stroke="#46738b"/>
      <rect x="5" y="5" width="190" height="90" rx="4" stroke="#538595"/>
      <rect x="10" width="180" height="10" fill="url(#pins)"/>
      <rect x="10" y="90" width="180" height="10" fill="url(#pins)"/>
      <path v-for="n in 13" :key="n" :d="`M${35+n*10} 10v8l-6 6v52l6 6v8`" stroke="#457287"/>
      <rect x="89" y="15" width="116" height="70" rx="3" fill="#143744" stroke="#8aabb1"/>
      <path stroke="#d6b87f" stroke-width="2.3" d="M172 25h9v-5h17v9h-13v9h13v9h-13v9h13v9h-13v9h13v6h-22V66"/>
      <rect x="94" y="15" width="78" height="5" fill="url(#pads)"/>
      <rect x="94" y="80" width="78" height="5" fill="url(#pads)"/>
      <rect x="94" y="22" width="81" height="58" rx="4" fill="#081e29"/>
      <rect x="94" y="20" width="81" height="57" rx="4" fill="url(#shield)" stroke="#edf6f7"/>
      <rect x="97" y="23" width="75" height="51" rx="3" stroke="#697f87" opacity=".5"/>
      <g fill="#364b56" font-family="Consolas, monospace">
        <text x="103" y="47" :font-size="target.length>8?9:12" font-weight="bold">{{ target.toUpperCase() || 'ESP-IDF' }}</text>
        <path d="M103 54h45m-45 4h32m-32 4h39" stroke="#7c9299" stroke-width="1.5"/>
        <path d="M155 57h4v4h-4zm6 0h4v4h-4zm-6 6h4v4h-4zm7 1h3v3h-3z"/>
      </g>
      <rect x="49" y="39" width="22" height="22" rx="2" fill="#101c23" stroke="#62828b"/>
      <path v-for="n in 6" :key="n" :d="`M${49+3*n} 34v5m0 22v5`" stroke="#c3c9c6" stroke-width="2"/>
      <g v-for="y in [16,66]" :key="y" :transform="`translate(11 ${y})`">
        <rect width="18" height="18" rx="2" fill="#a7b9c1"/>
        <circle cx="9" cy="9" r="6" fill="#182a37"/>
        <path d="M26 5h8m6 0h8m6 0h8m-36 8h8m6 0h8m6 0h8" stroke="#d7c4a9" stroke-width="4"/>
      </g>
      <rect x="-4" y="37" width="27" height="26" rx="3" fill="url(#shield)"/>
      <path d="M0 39v22m17 -18v5m0 4v5" stroke="#687c85" stroke-width="2"/>
      <rect x="77" y="35" width="6" height="9" rx="1" fill="#78f4bc"/>
      <rect x="77" y="51" width="6" height="9" rx="1" fill="#fe946c"/>
    </g>
  </svg>
</template>
