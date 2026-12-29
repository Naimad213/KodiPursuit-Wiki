import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docs: [
    {
      type: 'category',
      label: 'Getting started',
      collapsed: false,
      items: [
        'getting-started/introduction',
        'getting-started/prerequisites',
        'getting-started/installation',
        'getting-started/setting-up',
        'getting-started/tuning',
      ],
    },
    {
      type: 'category',
      label: 'Guide',
      collapsed: false,
      items: [
        'guide/creating-a-pose',
        'guide/chained-goto',
        'guide/following-a-path',
        'guide/autonomous-usage',
        'guide/teleop',
        'guide/states',
        'guide/subsystems-and-telemetry',
      ],
    },
    {
      type: 'category',
      label: 'KodiVisualizer',
      collapsed: false,
      items: ['kodivisualizer/kodivisualiser-constants', 'kodivisualizer/kodivisualiser-mock'],
    },
    'troubleshooting',
  ],
};

export default sidebars;
