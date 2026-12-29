// Everything you may want to change about the site, in one place.
// Each page is a Markdown file in content/pages/. Pages show in this order.
export default {
  name: 'KodiPursuit',
  tagline: 'Pure-pursuit path follower',
  team: 'Kodikas Robotics',
  url: 'https://naimad213.github.io/KodiPursuit',

  // [file, page address, sidebar label, title, one-line subtitle]
  top: [
    ['index', 'index', 'Introduction', 'Introduction', 'What is KodiPursuit?'],
    ['prerequisites', 'prerequisites', 'Prerequisites', 'Prerequisites', 'What you need before you start'],
    ['installation', 'installation', 'Installation', 'Installation', 'Add KodiPursuit to your FTC project'],
  ],
  guide: {
    label: 'Guide',
    pages: [
      ['setting-up', 'setting-up', 'Setting up', 'Setting up your robot', 'Name your hardware, then describe it once'],
      ['tuning', 'tuning', 'Tuning', 'Tune your robot', 'Run the 10-test tuner and save your numbers'],
      ['creating-a-pose', 'creating-a-pose', 'Creating a pose', 'Creating a pose', 'A position, a heading and the field frame'],
      ['chained-goto', 'chained-goto', 'Chained goTo', 'Creating a chained goTo', 'Queue waypoints, then execute'],
      ['following-a-path', 'following-a-path', 'Following a path', 'Following a path', 'Run the path from your OpMode'],
      ['autonomous-usage', 'autonomous-usage', 'Autonomous usage', 'Autonomous usage', 'A complete autonomous in one switch'],
      ['teleop', 'teleop', 'TeleOp', 'TeleOp', 'Field-centric driving with the same robot'],
      ['states', 'states', 'KodiPursuit states', 'KodiPursuit states', 'How a path is going, and how it ended'],
      ['subsystems-and-telemetry', 'subsystems-and-telemetry', 'Subsystems & telemetry', 'Subsystems, telemetry and safety', 'Mechanisms, power tiers, 10 Hz telemetry and safety'],
      ['kodivisualiser-constants', 'kodivisualiser-constants', 'Constants in KodiVisualizer', 'Modifying constants in KodiVisualizer', 'Change values from the browser'],
      ['kodivisualiser-mock', 'kodivisualiser-mock', 'KodiVisualizer mock setup', 'KodiVisualizer mock setup', 'Try it on your computer, with no robot'],
    ],
  },
  after: [
    ['troubleshooting', 'troubleshooting', 'Troubleshooting', 'Troubleshooting', 'What you see, why, and the fix'],
  ],
};
