// Background photo for each page banner. To change one, paste another image link (or a path such as
// '/images/pages/my-photo.jpg') at the FRONT of its line. Links are tried from left to right until one loads.
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=85`;
const CROWD = '/images/pages/contact-banner.jpg', HEARTS = '/images/pages/services-banner.jpg';   // stored in the project
export const BANNERS = {
  bookings: [U('1540575467063-178a50c2df87'), U('1501281668745-f7f57925c3b4'), CROWD],
  scan: [U('1492684223066-81342ee5ff30'), U('1459749411175-04bf5292ceea'), HEARTS],
  planner: [U('1559136555-9303baea8ebd'), U('1524178232363-1fb2b075b655'), HEARTS],        // planning together
  saved: [U('1516450360452-9312f5e86fc7'), U('1493676304819-0d7a8d026dcf'), CROWD],        // live set
  calendar: [U('1511671782779-c97d3d27a1d4'), U('1510915361894-db8b60106cb1'), HEARTS],    // music night
  profile: [U('1514525253161-7a46d19cd819'), U('1501281668745-f7f57925c3b4'), CROWD],      // stage lights
  notifications: [U('1503095396549-807759245b35'), U('1507924538820-ede94a04019d'), HEARTS], // theatre
  services: [HEARTS],
  contact: [CROWD],
  categories: [U('1429962714451-bb934ecdc4ec'), U('1459749411175-04bf5292ceea'), HEARTS],   // concert lights
  events: [U('1540039155733-5bb30b53aa14'), U('1501281668745-f7f57925c3b4'), CROWD],        // festival
  about: [U('1519741497674-611481863552'), U('1511795409834-ef04bbd61622'), CROWD],         // wedding
  privacy: [U('1505373877841-8d25f7d46678'), U('1475721027785-f74eccf877e2'), HEARTS],      // conference
  terms: [U('1540575467063-178a50c2df87'), U('1511578314322-379afb476865'), CROWD],         // event hall
  cookies: [U('1517694712202-14dd9538aa97'), U('1555066931-4365d14bab8c'), HEARTS],         // laptop
};
