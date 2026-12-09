import versions from '@/constant/renderers.json';

const tools = [
  {
    name: 'D2',
    version: versions.d2,
    description: 'Diagram scripting language with a Go compiler and a JavaScript SDK.',
    url: 'https://d2lang.com/',
    license: 'https://github.com/d2lang/d2/blob/master/LICENSE.txt',
  },
  {
    name: 'Mermaid',
    version: versions.mermaid,
    description: 'JavaScript library for turning text into diagrams and charts.',
    url: 'https://mermaid.js.org/',
    license: 'https://github.com/mermaid-js/mermaid/blob/develop/LICENSE',
  },
  {
    name: 'PlantUML',
    version: versions.plantuml,
    description: 'Tool for describing UML and other diagrams in text.',
    url: 'https://plantuml.com/',
    license: 'https://plantuml.com/download',
  },
  {
    name: 'Graphviz',
    version: versions.graphviz,
    description: 'Graph visualization software with several layout engines for DOT.',
    url: 'https://graphviz.org/',
    license: 'https://graphviz.org/license/',
  },
];

export default function SoftwareSchema() {
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Text to Diagram Tools Comparison',
    itemListOrder: 'https://schema.org/ItemListUnordered',
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: tool.name,
        softwareVersion: tool.version,
        description: tool.description,
        url: tool.url,
        license: tool.license,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: ['Windows', 'macOS', 'Linux'],
      },
    })),
  };

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
    />
  );
}
