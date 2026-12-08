// Every small heading, heading, paragraph and button label on the site.
// Edited in Admin → Page text. "*word*" makes a word blue.
//
// Each field: [label, store, prop, default, help, long]
//   store 'texts.x' → saved in site_content "texts" → { x: { prop } }
//   store 'hero' / 'about' → saved in that content key (shared with the Hero / About editors)
export const TEXT_SCHEMA = {
  Hero: [
    ['Badge', 'hero', 'badge', 'Available for work'],
    ['Name', 'hero', 'name', 'Saad Zubair'],
    ['Small line', 'hero', 'smallLine', 'SOFTWARE DEVELOPER · UI DESIGNER'],
    ['Typing prefix', 'hero', 'typingPrefix', 'I build'],
    ['Paragraph', 'hero', 'paragraph', 'Fast, responsive and accessible interfaces with clean code and motion that feels natural — from the first sketch to launch day.', '', true],
    ['Button 1', 'texts.hero', 'btn1', 'Introduce'],
    ['Button 2', 'texts.hero', 'btn2', 'Explore my work'],
  ],
  About: [
    ['Small heading', 'texts.about', 'kicker', 'ABOUT ME'],
    ['Heading', 'about', 'heading', 'A developer who *designs*, a designer who *codes*.', 'Wrap words in *stars* to make them blue.'],
    ['Paragraph', 'about', 'paragraph', "I'm Saad Zubair, a software developer. I build fast, professional websites and web apps — from business sites to online stores — and make sure they look great on every device. Press **Introduce** and I'll tell you myself.", 'Wrap words in **double stars** to make them bold.', true],
    ['Intro button', 'texts.about', 'introBtn', 'Introduce'],
    ['Resume button', 'texts.about', 'resumeBtn', 'Download resume'],
  ],
  Education: [
    ['Small heading', 'texts.education', 'kicker', 'EDUCATION'],
    ['Heading', 'texts.education', 'heading', 'Learning that shaped *how I build*.', 'Wrap words in *stars* to make them blue.'],
    ['View all link', 'texts.education', 'viewAll', 'View all certificates'],
  ],
  Skills: [
    ['Small heading', 'texts.skills', 'kicker', 'SKILLS'],
    ['Heading', 'texts.skills', 'heading', "From design to database, *I've got the stack*.", 'Wrap words in *stars* to make them blue.'],
    ['Paragraph', 'texts.skills', 'hint', 'Hover a key, click it, or just type on your keyboard. Every key is a tool I use to build websites.', 'Shown on computers.', true],
    ['Paragraph (phone)', 'texts.skills', 'hintMobile', 'Tap a key to see each tool I use to build websites.', 'Shown on phones.'],
  ],
  Projects: [
    ['Small heading', 'texts.projects', 'kicker', 'PROJECTS'],
    ['Heading', 'texts.projects', 'heading', 'Real products, *built end to end*.', 'Wrap words in *stars* to make them blue.'],
    ['Paragraph', 'texts.projects', 'hint', 'Pick a project below to explore it. See how it works and open the live demo.', 'Shown on computers.', true],
    ['Paragraph (phone)', 'texts.projects', 'hintMobile', 'Tap a project to explore it, then open the live demo.', 'Shown on phones.'],
    ['Live demo button', 'texts.projects', 'live', 'Live demo'],
    ['No demo label', 'texts.projects', 'soon', 'Live demo soon'],
  ],
  Services: [
    ['Small heading', 'texts.services', 'kicker', 'SERVICES'],
    ['Heading', 'texts.services', 'heading', 'What I can *build for you*.', 'Wrap words in *stars* to make them blue.'],
    ['Paragraph', 'texts.services', 'hint', 'From a simple business website to a full web app, designed, built and launched by one developer.', '', true],
    ['Steps heading', 'texts.services', 'stepsTitle', 'HOW WE WORK TOGETHER'],
    ['Steps note', 'texts.services', 'stepsNote', 'Four simple steps, from idea to launch.'],
    ['Banner title', 'texts.services', 'bannerTitle', "Have an idea? Let's build it together.", 'On phones the part after "?" moves to the second line.'],
    ['Banner text', 'texts.services', 'bannerText', "Tell me what you need, and I'll share a plan and timeline."],
    ['Banner button', 'texts.services', 'bannerBtn', 'Start a project'],
  ],
  Contact: [
    ['Small heading', 'texts.contact', 'kicker', 'CONTACT'],
    ['Heading', 'texts.contact', 'heading', "Let's build something *great together*.", 'Wrap words in *stars* to make them blue.'],
    ['Form title', 'texts.contact', 'formTitle', 'Send me a message'],
    ['Send button', 'texts.contact', 'send', 'Send message'],
    ['Success title', 'texts.contact', 'successTitle', 'Message sent!'],
    ['Success text', 'texts.contact', 'successText', "Thanks, I'll get back to you soon."],
  ],
  Navbar: [
    ['Home', 'texts.nav', 'home', 'Home'],
    ['About', 'texts.nav', 'about', 'About'],
    ['Education', 'texts.nav', 'education', 'Education'],
    ['Skills', 'texts.nav', 'skills', 'Skills'],
    ['Projects', 'texts.nav', 'projects', 'Projects'],
    ['Services', 'texts.nav', 'services', 'Services'],
    ['Contact', 'texts.nav', 'contact', 'Contact'],
  ],
}

// Default "texts" object, built from the schema
export const TEXT_DEFAULTS = (() => {
  const out = {}
  for (const fields of Object.values(TEXT_SCHEMA)) {
    for (const [, store, prop, def] of fields) {
      if (!store.startsWith('texts.')) continue
      const group = store.slice(6)
      out[group] = out[group] || {}
      out[group][prop] = def
    }
  }
  return out
})()

// Site helper: texts for one section, with defaults filled in
export function textsFor(texts, group) {
  const saved = (texts && texts[group]) || {}
  const out = { ...(TEXT_DEFAULTS[group] || {}) }
  for (const [k, v] of Object.entries(saved)) if (v !== '' && v != null) out[k] = v
  return out
}
