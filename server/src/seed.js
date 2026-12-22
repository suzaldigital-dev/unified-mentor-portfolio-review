const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const db = require('./db');
const { uploadsDir } = require('./config');
const covers = require('./covers');

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY).toISOString();

const DESIGNER_PASSWORD = 'Password123!';
// The seeded admin credentials can be overridden per deployment via environment variables.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@unifiedmentor.demo';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@12345';

function writeSeedCovers() {
  const dir = path.join(uploadsDir, 'seed');
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, build] of Object.entries(covers)) {
    fs.writeFileSync(path.join(dir, `${name}.svg`), build(), 'utf8');
  }
}

function seedDatabase({ force = false } = {}) {
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount > 0 && !force) return false;

  writeSeedCovers();

  if (force) {
    db.exec('DELETE FROM alerts; DELETE FROM feedback; DELETE FROM request_items; DELETE FROM review_requests; DELETE FROM portfolio_items; DELETE FROM users;');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('alerts','feedback','review_requests','portfolio_items','users');");
  }

  const memberHash = bcrypt.hashSync(DESIGNER_PASSWORD, 10);
  const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);

  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, title, bio, location, domain, experience_years, skills, expertise, company, availability, response_time, portfolio_url, linkedin_url, is_active, is_verified, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const users = [
    {
      id: 1, name: 'Ananya Sharma', email: 'ananya@unifiedmentor.demo', role: 'designer', title: 'UI/UX Designer',
      bio: "Second-year interaction design student in Pune. I like turning messy public-service journeys into calm, obvious interfaces — and I'm currently looking for a product design internship.",
      location: 'Pune', domain: 'UI/UX Design', exp: 2,
      skills: 'Figma, User Research, Wireframing, Prototyping, Design Systems',
      portfolio_url: 'https://www.behance.net/ananyasharma', linkedin_url: 'https://www.linkedin.com/in/ananya-sharma-design', days: 34,
    },
    {
      id: 2, name: 'Rohan Mehta', email: 'rohan@unifiedmentor.demo', role: 'designer', title: 'Architectural Designer',
      bio: 'Final-year architecture student focused on climate-responsive housing and adaptive reuse of old city fabric. Currently assembling my first professional portfolio for practice applications.',
      location: 'Pune', domain: 'Architecture', exp: 3,
      skills: 'AutoCAD, Revit, SketchUp, Lumion, Sustainable Design',
      portfolio_url: 'https://www.issuu.com/rohanmehta-arch', linkedin_url: '', days: 29,
    },
    {
      id: 3, name: 'Meera Iyer', email: 'meera@unifiedmentor.demo', role: 'designer', title: 'Brand & Graphic Designer',
      bio: 'Freelance brand designer working with craft-led businesses. I care about identities that feel rooted in the material they come from, and I am preparing a case-study-led portfolio for design studios.',
      location: 'Bengaluru', domain: 'Branding', exp: 4,
      skills: 'Illustrator, InDesign, Brand Strategy, Typography, Packaging',
      portfolio_url: 'https://www.behance.net/meeraiyer', linkedin_url: 'https://www.linkedin.com/in/meera-iyer-design', days: 41,
    },
    {
      id: 4, name: 'Arjun Verma', email: 'arjun@unifiedmentor.demo', role: 'designer', title: 'Product Designer',
      bio: 'Junior product designer (one year of experience) switching from a computer science background. I am building my first proper UX portfolio and would love honest feedback on how to tell research stories clearly.',
      location: 'Hyderabad', domain: 'UI/UX Design', exp: 1,
      skills: 'Figma, Wireframing, Prototyping, Accessibility',
      portfolio_url: 'https://www.figma.com/@arjunverma', linkedin_url: '', days: 18,
    },
    {
      id: 5, name: 'Kavya Nair', email: 'kavya@unifiedmentor.demo', role: 'mentor', title: 'Senior Product Designer',
      bio: 'I design payment and lending experiences at a Bengaluru fintech, and I have spent eight years helping early-career designers turn school projects into portfolios that get interviews. I love a clear case study and a well-justified design decision.',
      location: 'Bengaluru', domain: '', exp: 8,
      skills: 'Figma, Design Systems, User Interviews, Prototyping',
      expertise: 'UI/UX Design, Design Systems, Case Study Writing, Portfolio Storytelling',
      company: 'Nimbus Pay', availability: 'open', response_time: 'Within 3 days',
      portfolio_url: 'https://www.kavyanair.design', linkedin_url: 'https://www.linkedin.com/in/kavya-nair-ux', verified: 1, days: 60,
    },
    {
      id: 6, name: 'Devang Patel', email: 'devang@unifiedmentor.demo', role: 'mentor', title: 'Principal Architect',
      bio: 'Principal architect at Studio Aangan in Ahmedabad. Over twelve years I have led housing, adaptive-reuse and school projects across Gujarat. I review portfolios for young architects and love clean drawings that argue for themselves.',
      location: 'Ahmedabad', domain: '', exp: 12,
      skills: 'AutoCAD, Revit, Climate-responsive design, Model making',
      expertise: 'Architecture, Sustainable Design, Presentation Boards',
      company: 'Studio Aangan', availability: 'limited', response_time: 'Within 5 days',
      portfolio_url: 'https://www.studioaangan.in', linkedin_url: '', verified: 1, days: 55,
    },
    {
      id: 7, name: 'Ritu Kapoor', email: 'ritu@unifiedmentor.demo', role: 'mentor', title: 'Brand Designer & Art Director',
      bio: "Independent brand designer and art director in Mumbai. I have built identities for D2C food, textiles and culture brands for a decade. I'll nudge you to sharpen the story behind the visuals — because craft alone won't get you shortlisted.",
      location: 'Mumbai', domain: '', exp: 10,
      skills: 'Illustrator, InDesign, Brand Strategy, Art Direction',
      expertise: 'Branding, Typography, Packaging, Portfolio Storytelling',
      company: 'Independent', availability: 'open', response_time: 'Within 2 days',
      portfolio_url: 'https://www.ritukapoor.studio', linkedin_url: '', verified: 1, days: 48,
    },
    {
      id: 8, name: 'Sameer Khan', email: 'sameer@unifiedmentor.demo', role: 'mentor', title: 'UX Research Lead',
      bio: 'UX research lead at a health-tech company in Hyderabad. I have spent nine years running interviews, usability tests and accessibility audits, and I enjoy helping designers show the thinking behind their pixels.',
      location: 'Hyderabad', domain: '', exp: 9,
      skills: 'User interviews, Usability testing, WCAG, Service design',
      expertise: 'UX Research, Accessibility, Usability Testing, Case Study Writing',
      company: 'Lumen Health', availability: 'open', response_time: 'Within 4 days',
      portfolio_url: '', linkedin_url: 'https://www.linkedin.com/in/sameer-khan-research', verified: 1, days: 38,
    },
    {
      id: 9, name: 'Neha Joshi', email: 'neha@unifiedmentor.demo', role: 'mentor', title: 'Design Educator & Illustrator',
      bio: 'Illustrator and design educator based in Jaipur. I have taught editorial design and illustration for seven years and love helping students find a visual voice that feels like their own rather than a trend.',
      location: 'Jaipur', domain: '', exp: 7,
      skills: 'Procreate, Editorial layout, Storyboarding, Teaching',
      expertise: 'Illustration, Editorial Design, Portfolio Review, Presentation Boards',
      company: 'Independent', availability: 'limited', response_time: 'Within 3 days',
      portfolio_url: '', linkedin_url: '', verified: 1, days: 50,
    },
    {
      id: 10, name: 'Suzal Grover', email: ADMIN_EMAIL, role: 'admin', title: 'Founder & Platform Admin',
      bio: 'Admin account for the Portfolio Review & Creative Mentorship Platform.', location: 'Remote', exp: 0,
      skills: '', expertise: '', company: 'Unified Mentor', portfolio_url: '', linkedin_url: '', verified: 1, days: 60,
    },
  ];

  db.exec('BEGIN');
  try {
    for (const u of users) {
      insertUser.run(
        u.id, u.name, u.email, u.role === 'admin' ? adminHash : memberHash, u.role, u.title, u.bio || '', u.location || '',
        u.domain || '', u.exp || 0, u.skills || '', u.expertise || '', u.company || '', u.availability || 'open',
        u.response_time || '', u.portfolio_url || '', u.linkedin_url || '', 1, u.verified || 0, daysAgo(u.days || 30)
      );
    }

    const insertItem = db.prepare(
      `INSERT INTO portfolio_items (id, user_id, title, category, description, role, tools, project_url, year, duration, image_url, is_public, is_flagged, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)`
    );
    const items = [
      {
        id: 1, user: 1, cover: 'meditrack', title: 'MediTrack — clinic visits, without the wait', category: 'UI/UX Design',
        role: 'Product Designer · Self-initiated', tools: 'Figma, Maze, Miro', year: '2025', duration: '6 weeks',
        url: 'https://www.behance.net/gallery/219840231/MediTrack-Clinic-Booking-Case-Study', days: 12,
        desc: "MediTrack is a mobile-first appointment booking concept for neighbourhood clinics that still run on phone calls and paper registers. I shadowed six clinic visits, interviewed two receptionists and mapped the current five-step booking journey before designing a three-step flow: choose a symptom or specialty, pick a slot from live availability, and confirm with a WhatsApp reminder. In moderated tests with eight patients, task time fell from 4 min 10 s to 1 min 45 s and satisfaction rose from 3.2 to 4.6 out of 5. The visual system uses a calm teal palette and large, accessible tap targets for older and low-literacy users.",
      },
      {
        id: 2, user: 1, cover: 'saffron', title: 'Saffron — from pantry to plate', category: 'UI/UX Design',
        role: 'Product Designer · Side project', tools: 'Figma, Illustrator, Notion', year: '2024', duration: '4 weeks',
        url: 'https://www.behance.net/gallery/219840532/Saffron-Pantry-First-Meal-Planning', days: 20,
        desc: "Saffron began with a simple frustration: my parents throw away half a bottle of cream because they don't know what else it goes into. The app suggests three dinner recipes based on what is already in the kitchen, builds an auto-sorted grocery list for the week and learns dietary preferences over time. I designed the information architecture, a 60-recipe sample library and a warm, editorial visual system. In a two-week diary study with six students, weekly meal-planning time dropped from 35 minutes to under 8 minutes.",
      },
      {
        id: 3, user: 2, cover: 'casaverde', title: 'Casa Verde — courtyard housing for urban Pune', category: 'Architecture',
        role: 'Lead Student · Final-year thesis', tools: 'AutoCAD, Revit, Lumion, Photoshop', year: '2025', duration: '12 weeks',
        url: 'https://www.issuu.com/rohanmehta-arch/docs/casa-verde-thesis', days: 10,
        desc: "Casa Verde is a 24-unit courtyard housing proposal for a dense Pune neighbourhood, developed as my final-year architectural thesis. The brief invited a response to shrinking open space in tier-2 cities and rising cooling loads. The design arranges homes around three shared courtyards, pulls the massing apart to draw sea breeze through the site, and uses terracotta jaali screens and deep verandahs to shade west-facing rooms. The sheet set includes floor plans, sections, a passive-cooling study and a construction-cost estimate, supported by a 1:100 physical model and walkthrough renderings.",
      },
      {
        id: 4, user: 2, cover: 'readingroom', title: 'The Reading Room — a library in a textile warehouse', category: 'Architecture',
        role: 'Design Team · Adaptive reuse studio', tools: 'SketchUp, Enscape, Photoshop', year: '2024', duration: '8 weeks',
        url: 'https://www.issuu.com/rohanmehta-arch/docs/the-reading-room', days: 24,
        desc: "The Reading Room converts a defunct 1960s textile warehouse into a free neighbourhood library. The existing brick shell and steel trusses stay intact, while three large arched windows bring north light into the main reading hall. New timber bookshelves stop short of the roof so the old structure remains readable, and a mezzanine adds a quiet study zone above the stacks. I contributed measured drawings, the light-and-ventilation study and the final Enscape walkthrough. The proposal won best adaptive-reuse project in the studio jury.",
      },
      {
        id: 5, user: 3, cover: 'kalakari', title: 'Kalakari — a new voice for handloom', category: 'Branding',
        role: 'Brand Designer & Illustrator', tools: 'Illustrator, InDesign, Photoshop', year: '2025', duration: '6 weeks',
        url: 'https://www.behance.net/gallery/219840811/Kalakari-Handloom-Identity', days: 14,
        desc: "Kalakari is a complete identity for a 40-woman handloom collective in Kutch that sells tie-dyed and handwoven textiles. The brief was to move the collective away from a generic 'ethnic' look towards a contemporary brand that city stockists and online buyers would trust. The wordmark draws on loom geometry, the palette extracts natural indigo, turmeric and madder, and every motif comes from bandhani patterns the weavers already use. Deliverables included the logo system, stationery, product tags, packaging for three lines and a 12-page brand book.",
      },
      {
        id: 6, user: 3, cover: 'paperplanes', title: 'Paper Planes Quarterly — Issue 07', category: 'Editorial Design',
        role: 'Art Director · College magazine', tools: 'InDesign, Procreate, Lightroom', year: '2024', duration: 'Ongoing',
        url: 'https://www.behance.net/gallery/219841102/Paper-Planes-Quarterly', days: 26,
        desc: "Paper Planes is an independent print quarterly about slow design, craft and the people behind everyday objects. As art director and layout designer for issue 07, 'The Making Issue', I built a flexible 12-column grid, commissioned photography and illustration, and set the masthead and typography. The editorial style pairs a bold serif display face with tight captions and generous margins. The issue ran to 96 pages with a print run of 500 copies and sold out its first printing in three weeks.",
      },
      {
        id: 7, user: 4, cover: 'finlit', title: 'FinLit — making money sense fun for teens', category: 'UI/UX Design',
        role: 'UX Designer · Capstone project', tools: 'Figma, Principle, Maze', year: '2025', duration: '8 weeks',
        url: 'https://www.figma.com/community/file/1387420/FinLit-Case-Study', days: 8,
        desc: "FinLit helps 13-to-18-year-olds in India build real money habits. In a six-week capstone with three schools, I designed a gamified learning path where students earn XP for completing challenges such as building a budget, comparing EMI offers and spotting scam messages. The case study covers interview findings with 14 students, a check against NCERT financial-literacy objectives, the reward loop and accessibility work including large tap targets, readable contrast and a regional-language switch. Prototype testing with 12 students lifted average quiz scores from 4.1 to 7.8 out of 10.",
      },
      {
        id: 8, user: 4, cover: 'railyatri', title: 'RailYatri — a calmer station experience', category: 'UI/UX Design',
        role: 'Product Design Intern', tools: 'Figma, Miro, Stark', year: '2024', duration: '5 weeks',
        url: 'https://www.figma.com/community/file/1378112/RailYatri-Station-Redesign', days: 16,
        desc: "This redesign reimagines the station-day experience of RailYatri, focusing on the three moments that cause the most anxiety: finding the platform, reading departure changes and keeping PNR status handy underground. I mapped the current flow with a 34-year-old commuter and a family of four, then redesigned the boarding pass with an offline QR card, alerts for platform changes and a simplified route timeline. The visual language uses high-contrast type, a restrained navy-and-cream palette and colour only for status. Usability testing with eight commuters cut the time to find a platform from 41 seconds to 14.",
      },
    ];

    for (const it of items) {
      insertItem.run(
        it.id, it.user, it.title, it.category, it.desc, it.role, it.tools, it.url, it.year, it.duration,
        `/uploads/seed/${it.cover}.svg`, daysAgo(it.days), daysAgo(it.days)
      );
    }

    const insertRequest = db.prepare(
      `INSERT INTO review_requests (id, designer_id, mentor_id, title, message, focus_areas, status, mentor_note, follow_up_of, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const requests = [
      {
        id: 1, designer: 1, mentor: 5, title: 'Portfolio review for MediTrack case study',
        message: "Hi Kavya, I'm applying to product design internships and MediTrack is the first piece in my portfolio. I'd love your eyes on the case-study narrative and the visual hierarchy of the booking flow — especially whether the research section is doing enough work.",
        focus: 'Case Study Writing, Visual Hierarchy, Portfolio Storytelling', status: 'completed', days: 6, items: [1],
      },
      {
        id: 2, designer: 2, mentor: 6, title: 'Casa Verde review before firm applications',
        message: "Hi Devang, I'm preparing my portfolio for architecture firms and would really value feedback on how I present Casa Verde. Are the plans and sections reading clearly, and does the presentation board lead with the strongest idea?",
        focus: 'Presentation Boards, Sustainable Design', status: 'pending', days: 2, items: [3],
      },
      {
        id: 3, designer: 3, mentor: 7, title: 'Kalakari identity review — is the story sharp enough?',
        message: "Hi Ritu, I'm wrapping up the Kalakari brand case study. I'd love your take on whether the identity feels contemporary without losing the craft story, and whether the visual mockups are carrying the project.",
        focus: 'Branding, Typography, Portfolio Storytelling', status: 'completed', days: 9, items: [5],
      },
      {
        id: 4, designer: 4, mentor: 8, title: 'FinLit case study feedback (first portfolio piece)',
        message: "Hi Sameer, I'm a junior UX designer putting my first portfolio together. FinLit is my main project and I want to make sure the research story and the accessibility decisions come across clearly to hiring managers.",
        focus: 'UX Research, Accessibility, Case Study Writing', status: 'accepted', days: 3, items: [7],
      },
      {
        id: 5, designer: 1, mentor: 5, title: 'Follow-up after your MediTrack feedback',
        message: "Hi Kavya, thank you again for the detailed feedback! I rewrote the opening to lead with the pilot outcomes, reordered the screens around the three key decisions and removed the secondary icon exploration. Would you be open to a quick 15-minute look at the revised case study?",
        focus: 'Portfolio Storytelling, Case Study Writing', status: 'pending', days: 1, items: [1], followUpOf: 1,
      },
      {
        id: 6, designer: 4, mentor: 5, title: 'RailYatri redesign — which project should lead my portfolio?',
        message: "Hi Kavya, I have RailYatri and FinLit ready for my portfolio. Could you review RailYatri for clarity of the problem statement and tell me which project should lead? I want the portfolio to feel focused rather than like a collection of assignments.",
        focus: 'Case Study Writing, Visual Hierarchy', status: 'completed', days: 5, items: [8],
      },
      {
        id: 7, designer: 2, mentor: 6, title: 'Reading Room — adaptive reuse presentation',
        message: "Hi Devang, I'd love your feedback on how I present the Reading Room adaptive-reuse project, especially the drawings sheet and the light study.",
        focus: 'Presentation Boards, Architecture', status: 'declined', days: 8, items: [4],
        note: "Thanks for reaching out, Rohan. I'm at my review capacity this week and can't take on new requests right now. Please do send it again after the 20th — happy to look then.",
      },
    ];

    const link = db.prepare('INSERT INTO request_items (request_id, item_id) VALUES (?, ?)');
    for (const r of requests) {
      insertRequest.run(
        r.id, r.designer, r.mentor, r.title, r.message, r.focus, r.status, r.note || '',
        r.followUpOf || null, daysAgo(r.days), daysAgo(r.status === 'declined' ? r.days - 1 : r.days)
      );
      for (const itemId of r.items) link.run(r.id, itemId);
    }

    const insertFeedback = db.prepare(
      `INSERT INTO feedback (id, request_id, mentor_id, designer_id, overall_rating, strengths, comments, suggestions, resources, quality_rating, quality_note, rated_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    insertFeedback.run(
      1, 1, 5, 1, 4,
      "The problem framing is genuinely sharp — you started from six clinic visits and real observations rather than a generic 'booking is slow' premise, and the three-step flow is clearly legible in the before-and-after screens. The research snapshot with receptionists and patients gives a reviewer a reason to trust the decisions that follow.",
      "The middle of the case study loses momentum. You spend three screens on wireframe iterations that look almost identical, then rush past the outcome. Lead the whole story with the result (4 minutes down to 1 minute 45 seconds) or at least surface it in the hero. On visual hierarchy: the persona card is larger than the problem statement, the teal accent competes with your 'Book' buttons inside the doctor cards, and captions are 11px on a 1440 grid, which is hard to read during a portfolio scan. Tighten each screen to one idea — if a screen is about accessibility, show the tap-target audit and cut the secondary icon exploration.",
      "Rewrite the opening so the first screen states the problem, your role and the outcome in under 40 words. Move wireframe explorations into one 'selected decisions' spread showing only the three decisions that changed the final design. Set body captions to at least 14px and keep teal for one interactive element per screen. Finish with a short reflection on what you would change with more clinic time.",
      'Refactoring UI by Adam Wathan and Steve Schoger (hierarchy chapters); "How to Craft a UX Case Study" series on UX Collective; case study templates on Bestfolio.',
      5, 'Very specific and actionable. The note about leading with the outcome changed how I structured the whole case study.', daysAgo(4), daysAgo(5)
    );

    insertFeedback.run(
      2, 3, 7, 3, 5,
      "Kalakari is a strong, ownable identity. The wordmark has enough personality to work on a product tag while feeling credible on a city shelf, and the palette clearly comes from the material — indigo, turmeric, madder — rather than a generic 'earthy' moodboard. The brand book shows real thinking about how the collective will actually use the system.",
      "Your presentation is beautiful but a little too polite. It currently reads as 'nice brand' when the real story is sharper: 40 women moving from local sales to city stockists. Open with that tension. In the mockups, the packaging range is well photographed, but paper stocks and print processes aren't explained — add one line under each mockup on why that substrate suits the product. Typography is excellent in the wordmark; captions drift across three sizes, so set a clear caption scale and stick to it.",
      "Add a one-line project context on the hero image and name the collective's impact goal. Create a two-spread 'system in use' section showing tags, sleeve packaging and a wholesale catalogue. Replace one moodboard excerpt with a short note on the bandhani motifs you adapted, so reviewers see the research behind the form.",
      'Designing Brand Identity by Alina Wheeler; Identity Designed interviews by David Airey; packaging case studies on Dieline.',
      4, 'Super useful critique on the story. I had not realised I was hiding the collective behind the visuals. Would have loved one more concrete pointer on print specs.', daysAgo(7), daysAgo(8)
    );

    insertFeedback.run(
      3, 6, 5, 4, 3,
      "Great choice of problem — platform anxiety on the day of travel is real and under-designed. Your commuter and family-of-four research snapshots make the project relatable, and the offline boarding pass is a thoughtful, practical idea that clearly came out of observation.",
      "Right now the redesign reads as a UI reskin rather than an experience fix. You show the final ticket screen before explaining the station-day journey, so I don't know which moments you are trying to calm. The route timeline is your most useful piece of design but it is buried at the bottom of the screen. Replace the phone mockups on the first two screens with a journey map. On hierarchy: three different type sizes on one phone screen, colour used for both decoration and status, and captions that describe what is on screen rather than why it matters.",
      "Restructure into: the journey problem → three anxiety moments → design response for each → the measured result (41 s to 14 s). Make status the only use of colour in the ticket UI. Add one annotation per screen naming the design decision. End with what you would test next, such as platform-change notifications with first-time travellers.",
      'The Elements of User Experience by Jesse James Garrett; "Service design 101" on Nielsen Norman Group; the UK Design Council double-diamond framework.',
      5, 'Direct, fair and very helpful. The journey-map suggestion is exactly what was missing.', daysAgo(4), daysAgo(4)
    );

    const insertAlert = db.prepare(
      `INSERT INTO alerts (student_id, sender_id, request_id, type, title, message, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const alerts = [
      {
        student: 1, sender: 5, request: 1, type: 'selected', read: 1, days: 4,
        title: 'Your project has been selected',
        message: 'Congratulations! MediTrack has been selected as a featured case study for the next mentorship showcase. Keep your case study updated.',
      },
      {
        student: 1, sender: 5, request: 1, type: 'enhancement', read: 0, days: 2,
        title: 'Enhancement needed on MediTrack',
        message: 'Please add the measured outcome (4 min 10 s to 1 min 45 s) to the opening screen and compress the wireframe spreads into one selected-decisions page.',
      },
      {
        student: 4, sender: 8, request: 4, type: 'enhancement', read: 0, days: 1,
        title: 'Enhancement needed on FinLit',
        message: 'Your FinLit case study needs a clearer research summary and a short note on the accessibility decisions before it is ready for review.',
      },
      {
        student: 3, sender: 7, request: 3, type: 'selected', read: 1, days: 7,
        title: 'Your project has been selected',
        message: 'Kalakari has been selected for the brand identity showcase. Wonderful work on the wordmark and packaging system.',
      },
    ];
    for (const a of alerts) {
      insertAlert.run(a.student, a.sender, a.request, a.type, a.title, a.message, a.read, daysAgo(a.days));
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return true;
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  const seeded = seedDatabase({ force });
  console.log(seeded ? 'Database seeded successfully with demo data.' : 'Database already has data. Use "npm run seed -- --force" to reset it.');
}

module.exports = { seedDatabase, DESIGNER_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD };
