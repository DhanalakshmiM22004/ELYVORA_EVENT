// ===== EDIT ME: paste ANY real photo link for an event/category =====
// How to get a link: open a photo on unsplash.com / pexels.com / any website
//   -> right-click the photo -> "Copy image address" -> paste it as the FIRST item in that line.
// Each line can hold several links; the first one that works is used.
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
export const EVENTS = {
  'Summer Music Festival': [U('1459749411175-04bf5292ceea'), U('1429962714451-bb934ecdc4ec'), U('1540039155733-5bb30b53aa14')],
  'Indie Acoustic Nights': [U('1510915361894-db8b60106cb1'), U('1511671782779-c97d3d27a1d4')],
  'Electronic Sunrise DJ Set': [U('1516450360452-9312f5e86fc7'), U('1493676304819-0d7a8d026dcf')],
  'Theatre Night: The Last Act': [U('1503095396549-807759245b35'), U('1507924538820-ede94a04019d')],
  'Contemporary Art Exhibition': [U('1536924940846-227afb31e2a5'), U('1578301978693-85fa9c0320b9'), U('1547891654-e66ed7ebb968')],
  'Street Food Carnival': [U('1555939594-58d7cb561ad1'), U('1565299624946-b28f40a0ae38')],
  "Chef's Table Wine Evening": [U('1414235077428-338989a2e8c0'), U('1555396273-367ea4eb4db5')],
  'Esports Arena Cup': [U('1542751371-adc38448a05e'), U('1550745165-9bc0b252726f')],
  'Retro Gaming Expo': [U('1511512578047-dfb367046420'), U('1550745165-9bc0b252726f')],
  'Tech Leaders Summit': [U('1540575467063-178a50c2df87'), U('1475721027785-f74eccf877e2')],
  'Startup Pitch Day': [U('1559136555-9303baea8ebd'), U('1511578314322-379afb476865')],
  'Royal Wedding Expo': [U('1519741497674-611481863552'), U('1465495976277-4387d4b0b4c6')],
  'Sunset Yoga Retreat': [U('1506126613408-eca07ce68773'), U('1575052814086-f385e2e2ad1b')],
  'Marathon: Run for Chennai': [U('1452626038306-9aae5e071dd3'), U('1552674605-db6ffd4facb5')],
  'Pro Kabaddi Fan Night': [U('1461896836934-ffe607ba8211'), U('1517649763962-0c623066013b')],
  'AI & Web Hackathon 48h': [U('1504384308090-c894fdcc538d'), U('1555066931-4365d14bab8c')],
  'Stand-Up Comedy Live': [U('1527224857830-43a7acc85260'), U('1516280440614-37939bbacd81')],
  'Couture Fashion Week': [U('1509631179647-0177331693ae'), U('1469334031218-e382a71b716b')],
  'Photography Masterclass': [U('1452587925148-ce544e77e70d'), U('1516035069371-29a1b244cc32')] };
export const CATEGORIES = {
  Music: [U('1501281668745-f7f57925c3b4'), U('1514525253161-7a46d19cd819')], Arts: [U('1513364776144-60967b0f800f'), U('1578301978693-85fa9c0320b9')],
  Food: [U('1504674900247-0877df9cc836'), U('1565299624946-b28f40a0ae38')], Gaming: [U('1542751371-adc38448a05e'), U('1550745165-9bc0b252726f')],
  Corporate: [U('1505373877841-8d25f7d46678'), U('1475721027785-f74eccf877e2')], Wedding: [U('1511795409834-ef04bbd61622'), U('1465495976277-4387d4b0b4c6')],
  Wellness: [U('1544367567-0f2fcb009e0b'), U('1575052814086-f385e2e2ad1b')], Sports: [U('1461896836934-ffe607ba8211'), U('1517649763962-0c623066013b')],
  Tech: [U('1517694712202-14dd9538aa97'), U('1555066931-4365d14bab8c')], Comedy: [U('1527224857830-43a7acc85260'), U('1516280440614-37939bbacd81')],
  Fashion: [U('1509631179647-0177331693ae'), U('1469334031218-e382a71b716b')], Education: [U('1524178232363-1fb2b075b655'), U('1516035069371-29a1b244cc32')] };
