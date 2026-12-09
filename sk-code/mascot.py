# SK, the SK Code rabbit: a chubby sitting rabbit drawn the way Tux is drawn - big simple rounded shapes,
# a dark back, a white front, orange feet and nose, big friendly eyes. Original artwork.
import sys
NAVY, NAVY2, WHITE, CREAM, ORANGE, ORANGE2, PINK, INK = "#1c2a6b", "#121c4d", "#ffffff", "#e9ecf5", "#f59a23", "#d97706", "#f4a7b9", "#0b1030"
def rabbit(blink=False, hop=0):
    y = -hop
    eyes = (f'<path d="M150 {196+y}q16 -10 32 0" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/>'
            f'<path d="M218 {196+y}q16 -10 32 0" stroke="{INK}" stroke-width="7" fill="none" stroke-linecap="round"/>') if blink else (
            f'<ellipse cx="166" cy="{192+y}" rx="20" ry="25" fill="{WHITE}" stroke="{INK}" stroke-width="5"/>'
            f'<ellipse cx="234" cy="{192+y}" rx="20" ry="25" fill="{WHITE}" stroke="{INK}" stroke-width="5"/>'
            f'<circle cx="171" cy="{198+y}" r="10" fill="{INK}"/><circle cx="229" cy="{198+y}" r="10" fill="{INK}"/>'
            f'<circle cx="174" cy="{194+y}" r="3.5" fill="{WHITE}"/><circle cx="232" cy="{194+y}" r="3.5" fill="{WHITE}"/>')
    return f'''
<g>
  <!-- shadow -->
  <ellipse cx="200" cy="452" rx="{120-hop}" ry="14" fill="{INK}" opacity="0.14"/>
  <g transform="translate(0 {y})">
  <!-- ears -->
  <path d="M146 150C120 90 112 30 134 14c22-14 46 30 52 120z" fill="{NAVY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M146 136C132 92 128 52 138 40c10-8 26 26 30 92z" fill="{PINK}"/>
  <path d="M254 150c26-60 34-120 12-136-22-14-46 30-52 120z" fill="{NAVY}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M254 136c14-44 18-84 8-96-10-8-26 26-30 92z" fill="{PINK}"/>
  <!-- body: dark back, white front -->
  <path d="M200 130c-90 0-138 80-138 170 0 92 58 146 138 146s138-54 138-146c0-90-48-170-138-170z" fill="{NAVY}" stroke="{INK}" stroke-width="6"/>
  <path d="M200 176c-56 0-92 56-92 132 0 78 40 124 92 124s92-46 92-124c0-76-36-132-92-132z" fill="{WHITE}"/>
  <path d="M200 176c-56 0-92 56-92 132 0 22 4 42 10 58 8-60 40-120 82-120s74 60 82 120c6-16 10-36 10-58 0-76-36-132-92-132z" fill="{CREAM}" opacity="0.6"/>
  <!-- arms (paws held in front) -->
  <path d="M120 300c-6 30 10 54 34 52 16-2 18-22 6-36-12-14-26-26-40-16z" fill="{NAVY}" stroke="{INK}" stroke-width="5"/>
  <path d="M280 300c6 30-10 54-34 52-16-2-18-22-6-36 12-14 26-26 40-16z" fill="{NAVY}" stroke="{INK}" stroke-width="5"/>
  <!-- face mask -->
  <path d="M200 150c-52 0-80 34-80 66 0 34 34 58 80 58s80-24 80-58c0-32-28-66-80-66z" fill="{WHITE}" stroke="{INK}" stroke-width="5"/>
  {eyes}
  <!-- nose, mouth, teeth, cheeks -->
  <path d="M188 226h24c0 10-6 16-12 16s-12-6-12-16z" fill="{ORANGE}" stroke="{ORANGE2}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M200 242v8M200 250c-6 8-18 8-22 0M200 250c6 8 18 8 22 0" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="192" y="252" width="16" height="13" rx="3" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>
  <path d="M200 252v13" stroke="{INK}" stroke-width="2"/>
  <ellipse cx="146" cy="238" rx="13" ry="8" fill="{PINK}" opacity="0.8"/><ellipse cx="254" cy="238" rx="13" ry="8" fill="{PINK}" opacity="0.8"/>
  </g>
  <!-- feet, Tux-style orange -->
  <path d="M118 430c-30 0-44 22-30 30 22 12 74 10 94 0 12-8 0-30-28-30z" fill="{ORANGE}" stroke="{ORANGE2}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M282 430c30 0 44 22 30 30-22 12-74 10-94 0-12-8 0-30 28-30z" fill="{ORANGE}" stroke="{ORANGE2}" stroke-width="5" stroke-linejoin="round"/>
  <!-- tail peeking out -->
  <circle cx="330" cy="400" r="22" fill="{WHITE}" stroke="{INK}" stroke-width="5"/>
</g>'''
def svg(body, w=400, h=480, vb="0 0 400 480"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{body}</svg>\n'
out = sys.argv[1]
open(f"{out}/sk.svg", "w").write(svg(rabbit()))
open(f"{out}/sk-blink.svg", "w").write(svg(rabbit(blink=True)))
open(f"{out}/sk-hop.svg", "w").write(svg(rabbit(hop=22)))
