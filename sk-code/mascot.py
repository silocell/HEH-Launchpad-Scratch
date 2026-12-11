# SK, the SK Code rabbit (redesigned December 2026): flat shapes, Chausima's warm palette, a red scarf.
# Ink back, paper front, marigold feet and nose, coral inner ears; one ear folded. Original artwork.
#   python3 mascot.py .   writes sk.svg, sk-blink.svg, sk-hop.svg, costume-sk.svg, costume-sk-hop.svg, logo.svg
import sys, os
INK, PAPER, CORAL, MARIGOLD, KUMKUM = "#1F1A2E", "#F7F1E6", "#E9806C", "#E39B2D", "#C2412D"
def rabbit(blink=False, hop=0):
    y = -hop
    eyes = (f'<path d="M98 {117+y} q6 -5 12 0 M130 {117+y} q6 -5 12 0" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>' if blink else
            f'<ellipse cx="104" cy="{117+y}" rx="7.5" ry="9.5" fill="{INK}"/><ellipse cx="136" cy="{117+y}" rx="7.5" ry="9.5" fill="{INK}"/>'
            f'<circle cx="106.5" cy="{113.5+y}" r="2.6" fill="#fff"/><circle cx="138.5" cy="{113.5+y}" r="2.6" fill="#fff"/>')
    return f'''<ellipse cx="120" cy="222" rx="{62 - hop}" ry="7" fill="{INK}" opacity=".12"/>
<g transform="translate(0 {y})">
  <path d="M86 92 C70 58 68 22 82 12 C96 4 108 40 106 88 Z" fill="{INK}"/>
  <path d="M88 84 C79 58 78 32 85 25 C92 21 99 46 99 82 Z" fill="{CORAL}"/>
  <path d="M136 88 C138 54 150 26 166 26 C182 27 176 52 158 66 C152 71 148 80 148 92 Z" fill="{INK}"/>
  <path d="M142 82 C145 58 154 38 164 37 C172 38 167 52 156 61 C151 65 147 72 147 82 Z" fill="{CORAL}"/>
  <path d="M120 78 C82 78 60 110 58 152 C56 194 82 214 120 214 C158 214 184 194 182 152 C180 110 158 78 120 78 Z" fill="{INK}"/>
  <path d="M120 128 C94 128 80 150 80 174 C80 198 98 210 120 210 C142 210 160 198 160 174 C160 150 146 128 120 128 Z" fill="{PAPER}"/>
  <path d="M120 92 C96 92 82 106 82 122 C82 140 98 150 120 150 C142 150 158 140 158 122 C158 106 144 92 120 92 Z" fill="{PAPER}"/>
  {eyes.replace(f"{117+y}", "117").replace(f"{113.5+y}", "113.5")}
  <ellipse cx="92" cy="133" rx="7" ry="4.5" fill="{CORAL}" opacity=".55"/><ellipse cx="148" cy="133" rx="7" ry="4.5" fill="{CORAL}" opacity=".55"/>
  <path d="M114 128 h12 c0 4.5 -3 7 -6 7 s-6 -2.5 -6 -7z" fill="{MARIGOLD}"/>
  <path d="M120 135 v4 M120 139 c-3 4 -8 4 -10 0 M120 139 c3 4 8 4 10 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M78 150 C100 160 140 160 162 150 L164 162 C140 173 100 173 76 162 Z" fill="{KUMKUM}"/>
  <path d="M138 160 L146 192 L133 194 L129 164 Z" fill="{KUMKUM}"/>
  <path d="M135 173 L142 172 M137.5 183 L144.5 182" stroke="{MARIGOLD}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="88" cy="180" rx="10" ry="13" fill="{INK}" transform="rotate(28 88 180)"/>
  <ellipse cx="152" cy="180" rx="10" ry="13" fill="{INK}" transform="rotate(-28 152 180)"/>
</g>
<ellipse cx="96" cy="216" rx="20" ry="9" fill="{MARIGOLD}"/>
<ellipse cx="144" cy="216" rx="20" ry="9" fill="{MARIGOLD}"/>'''
def page(body, w, h):  # 240x240 art centred on a 400x480 canvas (Scratch costumes keep their old size)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 400 480"><g transform="translate(8 92) scale(1.6)">{body}</g></svg>\n'
out = sys.argv[1] if len(sys.argv) > 1 else "."
W = lambda n, s: open(os.path.join(out, n), "w").write(s)
W("sk.svg", page(rabbit(), 400, 480)); W("sk-blink.svg", page(rabbit(blink=True), 400, 480)); W("sk-hop.svg", page(rabbit(hop=14), 400, 480))
W("costume-sk.svg", page(rabbit(), 96, 115.2)); W("costume-sk-hop.svg", page(rabbit(hop=14), 96, 115.2))
head = f'''<path d="M22.5 30 C18 20 17.5 9 21.5 6.5 C25.5 4.5 28.5 15 28 29 Z" fill="{INK}"/><path d="M23.5 27 C21 20 20.8 12.5 22.8 10.6 C24.8 9.4 26.5 16.5 26.5 26.5 Z" fill="#F2B96B"/>
<path d="M36 29 C36.6 19 40 11 44.6 11 C49.2 11.3 47.4 18.6 42.2 22.8 C40.6 24.2 39.5 26.6 39.5 30 Z" fill="{INK}"/><path d="M38 27 C38.8 20 41.5 14.4 44.3 14.2 C46.6 14.5 45.2 18.5 42 21.1 C40.6 22.2 39.5 24.3 39.5 27 Z" fill="#F2B96B"/>
<ellipse cx="32" cy="41" rx="17" ry="15" fill="{INK}"/><path d="M32 31 C25 31 21 35 21 40 C21 45.5 25.6 49 32 49 C38.4 49 43 45.5 43 40 C43 35 39 31 32 31 Z" fill="{PAPER}"/>
<ellipse cx="27.4" cy="38.6" rx="2.3" ry="2.9" fill="{INK}"/><ellipse cx="36.6" cy="38.6" rx="2.3" ry="2.9" fill="{INK}"/><circle cx="28.1" cy="37.6" r=".85" fill="#fff"/><circle cx="37.3" cy="37.6" r=".85" fill="#fff"/>
<path d="M30.2 42.2 h3.6 c0 1.4 -.9 2.1 -1.8 2.1 s-1.8 -.7 -1.8 -2.1z" fill="{MARIGOLD}"/>'''
W("logo.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 40"><g transform="translate(2 4) scale(.5)"><rect width="64" height="64" rx="16" fill="{KUMKUM}"/>{head}</g>'
              f'<text x="42" y="28" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="23" fill="#fff" letter-spacing="-0.5">SK Code</text></svg>\n')
