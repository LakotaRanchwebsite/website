# Lakota Ranch website: START HERE

The guest website for Lakota Ranch: the Engh family's Red Devon cattle ranch in Remington, Virginia.
It is live at **lakotaranch.com** on Squarespace (Core plan).

## Who's who
- **Jeremy Engh**: owner. (540) 718-1139
- **Laurel Engh**: Jeremy's daughter and ranch manager; Farm Store, boarding, kennels and puppies. Owns this Claude account. (540) 216-4782
- **Jill**: weddings and the chapel. (540) 848-5298
- **Cory Rouse**: designed and built the site with Claude.
- Family email on the site: enghs@icloud.com

## How to work with the family
- Use short, confirmable steps at about a 5th-grade reading level. Go slow and wait for "done" before the next step.
- Never ask for passwords in chat. Lakota owns every account.
- Subscribers must opt in.
- Keep things simple; the family is not technical.

## Rules for content
- DNA results: say they are "on file". Never publish the UC Davis DNA lab login.
- Ignore lakotareddevons.com.
- Only the Farm Store takes money, through the Squarespace store (Core plan: no Squarespace transaction fee, only card fees).
  Weddings, kennels, hunts and visits stay "contact us".
- Agritourism (petting zoo, visits, hunts): Virginia requires warning signs at the entrance and at each activity, plus the same notice
  in written contracts (Va. Code § 3.2-6402).

## Folders in this zip
- **squarespace/**: the live pages. Each .txt file is the code for one page.
  Since Nov 28, 2026 each Squarespace Code Block holds only a one-line loader (see squarespace/ONE-LINE-CODES.txt),
  which pulls the page from GitHub. To change a page, edit its .txt file here and push to main; it goes live in
  about 10 minutes. No pasting into Squarespace is needed.
  | File | Squarespace page (slug) |
  |---|---|
  | 1-home.txt | /lakota (homepage) |
  | 2-cattle.txt | /lakota-cattle |
  | 3-sire.txt | /lakota-sire |
  | 4-farm-store.txt | /lakota-farm-store |
  | 5-consulting.txt | /lakota-consulting |
  | 6-junior-ranchers.txt | /lakota-junior-ranchers |
  | 7-visit.txt | /lakota-visit |
  | 8-graze-it.txt | /lakota-graze-it |
  | 9-lakota-story.txt | /lakota-story (The Lakota Devon Story, renamed Dec 28, 2026; history: catalog story merged with the old site) |
  | 10-management.txt | /lakota-management (Management Philosophy, catalog pp. 10-11; three tabs since Dec 28, 2026: The Soil, The Cattle, Grass-Fed Beef; #soil, #cattle and #beef open a tab) |
  | 11-kennels.txt | /lakota-kennels (Kennels & Stock Dogs) |
  | 12-weddings.txt | /lakota-weddings (Lakota Weddings and the chapel; since Dec 28, 2026 also photography, relic digs, Eat with Pete and the Laila Rose Foundation, copied from 7-visit.txt, so change both pages. It opens with a crowd photo and five buttons: Weddings, Agricultural Events (Eat with Pete), Metal Detecting and Civil War Relic Hunting, Photography, Laila Rose Foundation; links like /lakota-weddings#relic-digs open the right one) |
  | 13-hunt-club.txt | /lakota-hunt-club (Lakota Hunt Club) |
  | 14-petting-zoo.txt | /lakota-petting-zoo: now only forwards to /lakota-junior-ranchers#popup (the Pop-Up Petting Zoo was merged into Junior Ranchers Dec 14, 2026) |
  | 15-wildlife.txt | /lakota-wildlife (Lakota Wildlife: the wild animals on the ranch; photos and info to come) |
  | 16-podcast.txt | /lakota-podcast (The Devon Corner podcast: episode list with Spotify and YouTube links; the menu's Podcast link goes here) |
  | 17-bulls.txt | /lakota-cattle?page=bulls (Bulls, Semen & Embryos; split off from Lakota Genetics Dec 28, 2026) |
  | 18-awards.txt | /lakota-podcast?page=awards (Awards, Talks & Articles; split off from the home page Dec 28, 2026. No Squarespace page of its own: loader.js shows it when the podcast address ends in ?page=awards) |
  Lakota Genetics (2-cattle.txt) holds the genetic lines and the Lakota G1 story. Bulls, Semen & Embryos (17-bulls.txt) holds the Semen / Bulls / Embryos tabs
  and the snow slideshow. It has no Squarespace page of its own: loader.js shows it when the Genetics address ends in ?page=bulls. The semen and
  embryo program info sits under the cards on the Semen and Embryos tabs. Bull Test, retired sires and bull videos are inside the Bulls tab;
  links like /lakota-cattle?page=bulls#bull-test open that tab, and old /lakota-cattle#bull-test links are sent there. Semen has a 10-straw minimum on every bull. Heifers, pairs, stockers and feeders are not sold on the site.
  Code Block scripts do not run while you are logged in to Squarespace; check pages in a private window.
- **design/**: the source pages (.dc.html) from the Claude design canvas. The squarespace/ files are built from these.
  Main = home, Awards = Awards, Talks & Articles, Story = The Lakota Devon Story, Management = Management Philosophy, Cattle = Lakota Genetics, Bulls = Bulls, Semen & Embryos, Bull = sire detail, Store, Consulting, Junior = Junior Ranchers, Visit, Game = Graze It!,
  Kennels, Weddings, Hunt = Hunt Club, Zoo = Pop-Up Petting Zoo, Wildlife = Lakota Wildlife, Podcast = The Devon Corner episode list, Feed = Who's Hungry? (removed from the site for now). AddAnimal, Admin, Chores and TeamApp are early ranch-app screens, not website pages.
- **images/**: every photo and sprite. Pages refer to them as /_blob/<id>; images/blobmap.json maps id → file.
  Slideshows: the home page loop lives in images/slideshow/, and "Devons in the Virginia snow" (Lakota Genetics page) in images/snow/.
  Each folder's photos.txt lists the photos; add one with `python3 tools/add_slide.py [--folder snow] photo.jpg "Description"`.
  The bloodline photo galleries on 2-cattle.txt load straight from https://lakotaranchwebsite.github.io/website/images/ to keep the page small.
- **brand/**: logos, favicons (skull with full horns, transparent), coloring pages PDF, petting zoo photos,
  and the Jeremy and Laurel pixel characters.
- **tools/**: build_pages.py turns design/ pages into squarespace/ files (run from the repo root: `python3 tools/build_pages.py Kennels`). It packs images into the code. Only rebuild the pages you changed: the older pages were built with slightly different image settings. build_sqs.py is the old version.
  dc-lite.js is the small runtime the pages use. build.py makes the wix/ single-file games. Paths in the scripts point to the old workspace; update them first.
- **wix/**: single-file versions of Graze It! and Who's Hungry?.

## Customer reviews (Farm Store and Consulting pages)
reviews.js draws the "Leave a review" box and the approved reviews on both pages. A review a visitor sends is only emailed to Laurel
(through forms.js). To publish one, Laurel must say yes; then add it to the top of reviews.json and push to main. It shows on both pages:
`[{"name": "First Last", "place": "Town or farm, or leave out", "text": "Their words, unchanged"}]`
Never put a reviewer's email address in reviews.json: the repo is public. Never write or reword a review.

## Forms
Every form (Weddings, Booking, Kennels, Hunt Club, both on Junior Ranchers, the newsletter sign-up on Home and "Reserve pickup" in the Farm Store)
sends through forms.js, which emails Laurel using Web3Forms. The access key at the top of forms.js is public by design; never put a
password there. While KEY is empty, forms tell visitors to call instead. A thank-you shows only after Web3Forms accepts the message.

## Petting zoo (Junior Ranchers page)
Lil' Pete (miniature horse), Mac (miniature donkey), Drumstick (brown pig), Barbie (cream pig).
Cards without a photo are hidden. The banner has no characters (Jeremy and Laurel were removed Nov 28, 2026).

## Brand
Oxblood #7A2329, Espresso #2A1513, Cream #F3EAD7, Bone #E2C78E, Sage #3E5546.
Fonts: Rye (headlines), Oswald (labels), Source Sans 3 (body).

## Squarespace Custom CSS (already added: Website → Pages → Custom Code → Custom CSS)
```
#header, .header, .header-announcement-bar-wrapper, .header-display-mobile { display:none !important; }
html, body, #siteWrapper, #page, #sections, main { padding-top:0 !important; margin-top:0 !important; }
.page-section, .page-section .content-wrapper, .page-section .content { padding-top:0 !important; padding-bottom:0 !important; min-height:0 !important; }
.fe-block, .sqs-block, .sqs-block-content { padding:0 !important; margin:0 !important; }
.fluid-engine { row-gap:0 !important; }
```

## Settled facts
- The herd moved to Remington in 1990 (Laurel, Dec 28, 2026), not 1992 as the 2012 catalog intro says.
- The Lakota Bull Test ran from 2007 to 2020. Lakota still tests its own bulls the same way, but takes in no outside bulls and holds no sale; bulls are sold privately.
- Semen is not ordered online yet: the Semen cards say to reach out to Jeremy or Laurel, with both phone numbers.
- Lakota Genetics has 11 genetic lines. The Aussie line (11th, added Dec 28, 2026) still needs photos of Vix Jatz and Gowan Ross Johann (two separate bulls; Laurel will send them) and Tirranah (a bull of his own);
  the old lakotaranchva.com site never had real photos of the first two (it shows placeholders).

- Animal photos on the Genetics and sire pages link to each animal's public page on the Red Devon USA registry
  (search: https://ncbe.cgenregistry.ca/rdusa/Animal_Search.aspx; page: Anilk.aspx?Anikey=...). King Henry A176 is USDM44014.
  Not matched yet: Devonacres Big George, Effinghams Miss D25, Imp. Tisted Count, Lakotas G4, Tomotley Insignia, Effingham Guardsman,
  Lakota Guardsman W5, Lakotas Miss Double Olivia, Kinlochs Miss Q182, Lakotas Bayou Girl H12, L140, W423, Presidents U44.

## Still to confirm with Jeremy (marked [CONFIRM] or [TO COME] on the pages)
- Current cattle prices (Laurel set the semen prices Dec 28, 2026)
- Hunting season dates, photo and relic-dig prices, puppy availability
- Sources for the beef health claims
- Remaining registration numbers and pedigrees
- Names for the other petting zoo animals (goats, sheep, ducks, chickens) and their photos
- Whether Jill uses Square at the store counter

## Plans in progress
1. **Claude Team plan** for Lakota (3 Standard seats: Laurel, Jeremy, Cory). Needs a laurel@lakotaranch.com email first.
2. **Automatic updates**: the site code lives on GitHub at LakotaRanchwebsite/website (public, served by GitHub Pages at
   https://lakotaranchwebsite.github.io/website/). Each Squarespace Code Block becomes one line:
   `<script src="https://lakotaranchwebsite.github.io/website/loader.js" data-page="7-visit"></script>`
   (data-page = the squarespace/ file name without .txt). loader.js fetches that file and shows it, so a change pushed to
   main goes live in a few minutes without copy-and-paste. Keep the repo free of passwords and private logins: it is public.
3. **Ranch records**: Google Sheets and Drive for cattle, health, lineage and soil samples; AppSheet on the family's iPhones for notes in the field.
