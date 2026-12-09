import sharp from 'sharp'
import { writeFileSync } from 'fs'

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <!-- Deep background: Sceptre Red → Java Brown -->
    <radialGradient id="bg" cx="38%" cy="30%" r="80%">
      <stop offset="0%"   stop-color="#7a1520"/>
      <stop offset="45%"  stop-color="#4D0E12"/>
      <stop offset="100%" stop-color="#1a0c0a"/>
    </radialGradient>

    <!-- Glass body: subtle white gradient top→bottom -->
    <linearGradient id="glass" x1="0%" y1="0%" x2="30%" y2="100%">
      <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.18"/>
      <stop offset="45%"  stop-color="#ffffff" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.08"/>
    </linearGradient>

    <!-- Cerulean bottom glow -->
    <radialGradient id="cerulean" cx="72%" cy="88%" r="55%">
      <stop offset="0%"   stop-color="#A5BCD6" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#A5BCD6" stop-opacity="0"/>
    </radialGradient>

    <!-- Specular top-left highlight -->
    <radialGradient id="spec" cx="22%" cy="16%" r="48%">
      <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.42"/>
      <stop offset="60%"  stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>

    <!-- Inner glow at top edge -->
    <linearGradient id="topglow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="12%"  stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>

    <clipPath id="clip">
      <rect width="512" height="512" rx="116"/>
    </clipPath>
  </defs>

  <!-- Base shape -->
  <rect width="512" height="512" rx="116" fill="url(#bg)"/>

  <g clip-path="url(#clip)">
    <!-- Glass overlay -->
    <rect width="512" height="512" fill="url(#glass)"/>
    <!-- Cerulean bloom bottom-right -->
    <rect width="512" height="512" fill="url(#cerulean)"/>
    <!-- Specular highlight -->
    <rect width="512" height="512" fill="url(#spec)"/>
    <!-- Top-edge glow band -->
    <rect width="512" height="512" fill="url(#topglow)"/>

    <!-- Bar chart: 3 bars -->
    <rect x="84"  y="310" width="92" height="140" rx="18" fill="white" fill-opacity="0.88"/>
    <rect x="210" y="196" width="92" height="254" rx="18" fill="white" fill-opacity="1"/>
    <rect x="336" y="112" width="92" height="338" rx="18" fill="white" fill-opacity="0.88"/>

    <!-- Trend line over bars -->
    <polyline points="130,286 256,170 382,86"
              fill="none" stroke="white" stroke-width="14"
              stroke-linecap="round" stroke-linejoin="round"
              stroke-opacity="0.38"/>

    <!-- Trend dots -->
    <circle cx="130" cy="286" r="10" fill="white" fill-opacity="0.55"/>
    <circle cx="256" cy="170" r="10" fill="white" fill-opacity="0.55"/>
    <circle cx="382" cy="86"  r="10" fill="white" fill-opacity="0.55"/>
  </g>

  <!-- Outer rim highlight (not clipped — draws on top of rounded rect edge) -->
  <rect x="1.5" y="1.5" width="509" height="509" rx="115"
        fill="none" stroke="white" stroke-width="2.5" stroke-opacity="0.20"/>
</svg>`

async function generate(svgStr, outPath, size) {
  await sharp(Buffer.from(svgStr))
    .resize(size, size)
    .png()
    .toFile(outPath)
  console.log(`✓ ${outPath} (${size}×${size})`)
}

await generate(svg, 'public/icon-512.png', 512)
await generate(svg, 'public/icon-192.png', 192)
await generate(svg, 'public/apple-touch-icon.png', 180)

// Update favicon.svg in-place
writeFileSync('public/favicon.svg', svg)
console.log('✓ public/favicon.svg updated')
