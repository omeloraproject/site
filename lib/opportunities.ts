/**
 * What the public reads about our ongoing roles, by their record in Airtable's Activities table. Airtable decides whether a
 * role is open. Bridge has the matching instructions and forms in src/lib/opportunities. Nothing here is private.
 */
export type Opportunity = {
  id: string;
  /** Its permanent address, /activities/<slug>. Bridge uses the same one at /start/<slug>. */
  slug: string;
  title: string;
  /** The program the work is for. These are independent organizations, and none of them is a formal partner. */
  organization: { name: string; href: string; relation: string };
  /** Shown in the larger list at the top. */
  featured: boolean;
  category: string;
  /** Which kind of volunteering it counts as on /volunteer. */
  kind: "learning" | "materials" | "access";
  description: string;
  time: string;
  /** Typical minutes for one assignment. Null when people choose their own. */
  minutes: number | null;
  /** Work someone does whenever they like, or a regular commitment. */
  flexible: boolean;
  beginner: boolean;
  eligibility: string;
  skills: string;
  training: string | null;
  focus: string;
  /** Someone needs to read and write another language. */
  anyLanguage?: boolean;
  /** Another organization's sign-up comes first. */
  external: string | null;
  helps: string;
  does: string[];
  submits: string;
  example: string;
  hours: string;
  questions: [string, string][];
};

const AGES = "Ages 13 and up";
const PERMISSION: [string, string] = ["What happens to my work?", "You decide whether we can publish it. If you say yes, it's shared for free under a Creative Commons license with your name or pen name on it. If you're under 18, a parent or guardian also needs to agree before anything is published. You can still earn service hours if you'd rather keep it private."];
const AGAIN = (noun: string): [string, string] => ["Can I do this more than once?", `Yes. You only join once, and you can start another ${noun} whenever you'd like. There's no deadline and no minimum.`];
const spent = (usual: string) => `Record the time you spend on each assignment when you submit it. Most people need ${usual}. A director reviews your work and confirms the hours before they're added to your service record. You can earn hours for honest, complete work even if it needs more editing before it's published.`;

export const OPPORTUNITIES: readonly Opportunity[] = [
  {
    id: "rec8yBi3dQpcvfsUA", slug: "live-chat-tutor", title: "Live Chat Tutor", featured: true, category: "Tutoring", kind: "learning",
    organization: { name: "UPchieve", href: "https://upchieve.org/volunteer", relation: "UPchieve is an independent nonprofit that approves and trains its own tutors. Omelora helps you get started and keeps a record of your verified hours." },
    description: "Help middle and high school students work through homework questions in real time. Choose a subject you're comfortable teaching and provide free academic support through UPchieve's online tutoring platform. You can volunteer whenever you're available, without needing to turn on your camera.",
    time: "Flexible", minutes: null, flexible: true, beginner: false, eligibility: "Students in grade 9 or above", skills: "Confidence in at least one school subject", training: "Required, through UPchieve", focus: "Homework help in math, science, reading and more",
    external: "UPchieve has its own sign-up. You'll create an account with them, verify your identity, finish their training and pass a subject quiz before you can tutor.",
    helps: "Private tutoring is expensive, and many students have nobody to ask when they get stuck on homework at night. When you accept a request, one student gets patient, one-on-one help at the moment they need it.",
    does: ["Create your UPchieve account and complete their ID check and training.", "Get certified in a subject by passing a short quiz.", "Accept requests from students whenever you're free, and work through each problem together using chat and a shared whiteboard.", "Ask UPchieve for your official hours report, then add it in Bridge."],
    submits: "The dates you tutored, your subject, your direct tutoring minutes and the official hours report from UPchieve. Please don't send us anything about the students you help, such as names or screenshots of conversations.",
    example: "Four Algebra sessions in one week add up to 135 minutes of direct tutoring. With the official report attached, that's 2.25 service hours.",
    hours: "We count your direct tutoring minutes exactly as they appear in UPchieve's report. Waiting for a request, training, referrals and quizzes aren't tutoring time, so they're not included. A director checks the report before adding the hours to your record.",
    questions: [["Do I need to turn on my camera?", "No. You'll talk with students through a written chat and a shared whiteboard."], ["How much time do I need to commit?", "As much or as little as you like. You can tutor for half an hour after school or a few times a week."], ["How often should I send in my hours?", "Weekly or monthly works well. Each report should cover new dates."], ["Do I send my ID to Omelora?", "No. Only UPchieve checks your identification, so please don't send it to us."]],
  },
  {
    id: "recdXrqenIr5kmTFk", slug: "childrens-story-author", title: "Children's Story Author", featured: true, category: "Writing", kind: "materials",
    organization: { name: "African Storybook", href: "https://www.africanstorybook.org/", relation: "African Storybook is an independent digital library that anyone can contribute to. Omelora reviews your story first, and African Storybook makes its own decisions about which stories it approves." },
    description: "Write and illustrate an original children's story that helps young readers develop confidence in reading. Your work will be reviewed by Omelora for publication through African Storybook, a free digital library that makes children's books available in languages spoken across Africa.",
    time: "1–2 hours per story", minutes: 90, flexible: true, beginner: true, eligibility: AGES, skills: "None needed", training: null, focus: "Early reading", external: null,
    helps: "Children learn to read by reading, and many classrooms have only a handful of books. A short story with clear words and a character worth following gives a new reader one more reason to turn the page.",
    does: ["Choose a reading level and read a few stories written for it.", "Write your story page by page in Bridge, starting from our eight-page template.", "Draw your own pictures, use openly licensed ones, or describe each scene for an illustrator.", "Read it aloud, then submit it for feedback from an editor."],
    submits: "A finished story, written in Bridge or uploaded as a PDF, with credits for the words and pictures.",
    example: "An eight-page story about a girl who finds her missing library book. Each page has one or two short sentences and its own picture.",
    hours: spent("one to two hours for a story"),
    questions: [["Do I need to be good at drawing?", "No. You can describe each picture instead, or use images that are free to share."], ["Can I write in another language?", "We're reviewing original stories in English for now. If you'd like to work in another language, take a look at Children's Book Translator."], ["Can I use AI to write it?", "The story needs to be your own original writing. That's what makes it worth reading, and what your service hours recognize."], PERMISSION, AGAIN("story")],
  },
  {
    id: "recEtWA0cFpw853W5", slug: "offline-learning-content-developer", title: "Offline Learning Content Developer", featured: true, category: "Lesson writing", kind: "materials",
    organization: { name: "Kolibri", href: "https://learningequality.org/kolibri/", relation: "Kolibri is a free offline learning platform made by Learning Equality, an independent nonprofit. Omelora is building its own collection of lessons for schools to use on it." },
    description: "Create educational lessons for students who don't have reliable internet access. You'll develop short explanations, practice exercises and answer guides that Omelora can organize into downloadable learning collections for schools and learning centers.",
    time: "1–2 hours per lesson", minutes: 90, flexible: true, beginner: true, eligibility: AGES, skills: "A school subject you can explain clearly", training: null, focus: "Math, English, science and digital skills", external: null,
    helps: "When a school has computers but no reliable internet, most online lessons are out of reach. A lesson that works completely offline can be copied from one computer to the next and used for years.",
    does: ["Pick a topic from our list or suggest your own.", "Write a short explanation and work through one example.", "Create at least five practice questions, and explain each answer.", "Check that a student could finish it without going online, then submit it for review."],
    submits: "One complete lesson, written in Bridge or uploaded as a PDF. Your answer key and teacher notes stay separate from the student pages.",
    example: "A lesson on equivalent fractions for grades 3 to 5, with a short introduction, one worked example, five questions and a separate answer key.",
    hours: spent("one to two hours for a lesson"),
    questions: [["Which subjects can I choose?", "Math, English, science, digital literacy, computer skills and exam preparation all fit. Our topic list is a good place to start."], ["Do I need to know how Kolibri works?", "No. You'll write the lesson in Bridge, and our team prepares it for Kolibri."], PERMISSION, AGAIN("lesson")],
  },
  {
    id: "recYDLyiVAvbsp0jJ", slug: "virtual-science-lab-designer", title: "Virtual Science Lab Designer", featured: false, category: "Lesson writing", kind: "materials",
    organization: { name: "PhET", href: "https://phet.colorado.edu/", relation: "PhET is an independent project at the University of Colorado Boulder. Its team reviews every activity and decides what to include in its library." },
    description: "Help students explore science without needing access to expensive laboratory equipment. Design a guided experiment using a free interactive simulation, then create a worksheet and teacher guide that can be used in classrooms around the world.",
    time: "60–90 minutes", minutes: 75, flexible: true, beginner: false, eligibility: AGES, skills: "A science topic you've studied", training: null, focus: "Physics, chemistry, biology and earth science", external: null,
    helps: "Many students learn about experiments without ever getting to run one. A simulation and a good set of questions let them predict, test and measure for themselves, even in a school without a lab.",
    does: ["Explore PhET's free simulations until one makes you curious.", "Choose one thing for students to change and one thing for them to measure.", "Write the prediction, steps, results table and questions.", "Run your own lab offline, then write a guide for the teacher."],
    submits: "A student worksheet and a teacher guide, along with a link to the simulation you used.",
    example: "A pendulum lab where students predict what changes the swing, record five trials and explain the pattern they find.",
    hours: spent("60 to 90 minutes for a lab"),
    questions: [["Do I need to code anything?", "No. The simulations already exist. You're designing the experiment around one."], ["Will PhET publish my lab?", "We prepare approved labs for PhET, but their team makes the final decision, so we can't promise it."], PERMISSION, AGAIN("lab")],
  },
  {
    id: "rec8c99SYgbEEB4Tk", slug: "childrens-book-translator", title: "Children's Book Translator", featured: false, category: "Translation", kind: "materials",
    organization: { name: "African Storybook", href: "https://www.africanstorybook.org/", relation: "African Storybook is an independent digital library that anyone can contribute to. Omelora reviews your translation first, and African Storybook makes its own decisions about which ones it approves." },
    description: "Help children discover stories in a language they understand. Translate a short illustrated book into a language you speak and write fluently, working with another reader to make sure the story feels natural and engaging.",
    time: "1–2 hours", minutes: 90, flexible: true, beginner: false, eligibility: `${AGES}, fluent in the language you choose`, skills: "Fluency in English and another language", training: null, focus: "Early reading", anyLanguage: true, external: null,
    helps: "It's much easier to learn to read in a language you already speak. Your translation can turn a story a child would struggle through into one they can enjoy.",
    does: ["Choose a short, openly licensed book from African Storybook.", "Check that it isn't already available in your language.", "Translate each page beside the original, the way you'd tell the story out loud.", "Ask another fluent reader to check it, then submit it."],
    submits: "A page-by-page translation with the original book's link, credits and license.",
    example: "A short beginner's book translated from English into Swahili and checked by a second fluent reader.",
    hours: spent("one to two hours for a book"),
    questions: [["Which languages can I translate into?", "Any language you read and write fluently. Languages with fewer children's books are especially helpful."], ["What if I don't know another fluent reader?", "Submit your translation and let us know. We'll try to match you with another volunteer."], ["Can I use a translation app?", "You can look up a word, but the translation needs to be yours. A machine translation on its own won't be approved."], PERMISSION, AGAIN("book")],
  },
  {
    id: "recHbhzgKXDXJcXt6", slug: "math-practice-lesson-writer", title: "Math Practice Lesson Writer", featured: false, category: "Lesson writing", kind: "materials",
    organization: { name: "OER Commons", href: "https://oercommons.org/", relation: "OER Commons is an independent public library of free teaching materials that anyone can add to." },
    description: "Help students strengthen their mathematics skills with free practice materials they can use independently. Choose a topic, create original questions and explain each answer in a way that helps students understand how to solve similar problems.",
    time: "45–75 minutes", minutes: 60, flexible: true, beginner: true, eligibility: AGES, skills: "A math topic you know well", training: null, focus: "Math", external: null,
    helps: "An answer key tells students whether they're right. A clear explanation shows them what to do next time, which matters most when there's nobody nearby to ask.",
    does: ["Choose one math skill from our list or suggest your own.", "Solve an example step by step, and explain why each step works.", "Write five original questions that go from easier to harder.", "Explain every answer, then solve your own questions again to check them."],
    submits: "A worked example, five original questions, and a separate answer key with explanations.",
    example: "A grade 6 lesson on unit rates with one worked example and five questions about prices, recipes and travel times.",
    hours: spent("45 to 75 minutes for a lesson"),
    questions: [["Can I use questions from a textbook?", "No. The questions need to be your own so that we're allowed to share them."], ["What level of math should I choose?", "Anything from early counting to precalculus. Choose a topic you could explain to a friend."], PERMISSION, AGAIN("lesson")],
  },
  {
    id: "recRC4t3n8P9C0LGU", slug: "offline-education-resource-curator", title: "Offline Education Resource Curator", featured: false, category: "Research", kind: "access",
    organization: { name: "SolarSPELL", href: "https://solarspell.org/", relation: "SolarSPELL is an independent initiative at Arizona State University. It welcomes suggestions and chooses what goes into its libraries." },
    description: "Help build collections of educational materials for classrooms with limited internet connectivity. You'll discover openly licensed learning resources, test them offline and organize your findings for review and potential contribution to the SolarSPELL digital library.",
    time: "60–90 minutes", minutes: 75, flexible: true, beginner: true, eligibility: AGES, skills: "Careful research", training: null, focus: "Any school subject", external: null,
    helps: "There are thousands of free lessons online, but many can't legally be shared or won't open without internet. Finding the ones that really work saves teachers hours of searching.",
    does: ["Choose one topic and one age group.", "Find five free resources that would help students learn it.", "Check that each license allows other people to share it.", "Download each one, turn off your internet and make sure it still opens."],
    submits: "A collection of five resources with their links, licenses, offline test results and a note on how a teacher could use each one.",
    example: "Five resources about clean water for grades 3 to 5, each with its license page and the result of an offline test on a phone.",
    hours: spent("60 to 90 minutes for a collection"),
    questions: [["Can I include anything that's free online?", "No. Free to read doesn't always mean free to share. Look for a page that gives permission, such as a Creative Commons license."], AGAIN("collection")],
  },
  {
    id: "recEZ2AZYfflZe8uo", slug: "textbook-accessibility-reviewer", title: "Textbook Accessibility Reviewer", featured: false, category: "Accessibility", kind: "access",
    organization: { name: "OpenStax", href: "https://openstax.org/", relation: "OpenStax is an independent publisher of free textbooks at Rice University. Anyone can suggest a correction, and its team decides what to change." },
    description: "Help make educational materials more accessible to students with visual disabilities. Review diagrams, charts and illustrations in free textbooks and identify information that students using screen readers might miss.",
    time: "30–60 minutes", minutes: 45, flexible: true, beginner: true, eligibility: AGES, skills: "A phone or computer with a screen reader", training: null, focus: "Accessible textbooks", external: null,
    helps: "A student who can't see a diagram depends on its written description. If that description leaves out a label or a trend, they miss part of the lesson that everyone else gets.",
    does: ["Open a free OpenStax textbook in a subject you've studied.", "Turn on the screen reader that's already on your phone or computer.", "Listen to three figures, and write down what you hear.", "Describe anything that's missing, or note that the figure already works well."],
    submits: "Three figure reviews with the page link, what the screen reader said and a better description where one is needed.",
    example: "Three figures from a biology chapter. Two already work well, and one is missing the labels a student would need.",
    hours: spent("30 to 60 minutes for three figures"),
    questions: [["What if I don't find any problems?", "That's a useful result, and it counts just the same. Please report only what you find."], ["I've never used a screen reader. Is that okay?", "Yes. VoiceOver, TalkBack and NVDA are free, and we link to guides for getting started."], ["Do you send every report to OpenStax?", "Only the ones a second person has confirmed."], AGAIN("review")],
  },
];

const byId = new Map(OPPORTUNITIES.map((o) => [o.id, o])), bySlug = new Map(OPPORTUNITIES.map((o) => [o.slug, o]));
export const opportunityFor = (id: string): Opportunity | null => byId.get(id) ?? null;
export const opportunityBySlug = (slug: string): Opportunity | null => bySlug.get(slug) ?? null;
