
import { useEffect, useState } from 'react';
import {
  Sun, Wind, Sprout, Droplets, ArrowUpRight,
  ExternalLink, BookOpen, ShieldCheck, CheckCircle2
} from 'lucide-react';
import api from '../services/api';

const icons = {
  sun: Sun,
  wind: Wind,
  sprout: Sprout,
  droplets: Droplets
};

const fallback = [
  {
    id: 'solar',
    title: 'Solar Energy',
    category: 'Most accessible',
    icon: 'sun',
    description: 'Solar energy converts sunlight into electricity using photovoltaic (PV) panels. Rooftop solar systems can help households reduce their electricity bills and dependence on conventional grid power.',
    benefits: [
      'Clean electricity with low operating emissions',
      'Suitable for homes, schools and commercial buildings',
      'Low routine maintenance requirements',
      'Can reduce monthly electricity expenses'
    ],
    considerations: [
      'Requires suitable roof space',
      'Shade and orientation affect generation',
      'Initial installation investment is required'
    ],
    links: [
      { label: 'Ministry of New and Renewable Energy', url: 'https://mnre.gov.in/' },
      { label: 'PM Surya Ghar Rooftop Solar Portal', url: 'https://pmsuryaghar.gov.in/' }
    ]
  },
  {
    id: 'wind',
    title: 'Wind Energy',
    category: 'Site dependent',
    icon: 'wind',
    description: 'Wind turbines convert the kinetic energy of moving air into electricity. Wind power is particularly useful in locations with consistent wind speeds and suitable open land or coastal conditions.',
    benefits: [
      'Renewable source of electricity',
      'Low operational carbon emissions',
      'Can complement solar power',
      'Useful for large-scale electricity generation'
    ],
    considerations: [
      'Depends on local wind conditions',
      'Requires appropriate land and location',
      'Noise and environmental impacts need assessment'
    ],
    links: [
      { label: 'MNRE Wind Energy Programme', url: 'https://mnre.gov.in/' },
      { label: 'National Institute of Wind Energy', url: 'https://niwe.res.in/' }
    ]
  },
  {
    id: 'biomass',
    title: 'Biomass Energy',
    category: 'Local resource',
    icon: 'sprout',
    description: 'Biomass energy uses organic materials such as agricultural residues, animal waste and biodegradable waste to produce heat, electricity or biogas. It can support waste management and local energy production.',
    benefits: [
      'Makes productive use of organic waste',
      'Can produce biogas for cooking and energy',
      'Supports rural and agricultural communities',
      'Reduces waste sent to landfills when managed properly'
    ],
    considerations: [
      'Requires a reliable supply of organic material',
      'Emissions must be properly controlled',
      'Processing and maintenance facilities are needed'
    ],
    links: [
      { label: 'MNRE Bioenergy Programme', url: 'https://mnre.gov.in/' },
      { label: 'National Bioenergy Portal', url: 'https://biourja.mnre.gov.in/' }
    ]
  },
  {
    id: 'hydro',
    title: 'Hydropower',
    category: 'Geography dependent',
    icon: 'droplets',
    description: 'Hydropower generates electricity by using flowing or falling water to rotate turbines. Small and micro-hydropower systems can serve suitable locations with dependable water resources.',
    benefits: [
      'Renewable electricity generation',
      'Can provide relatively consistent power at suitable sites',
      'Long operating life with proper maintenance',
      'Useful for certain remote communities'
    ],
    considerations: [
      'Requires suitable water flow and elevation',
      'Environmental impacts need assessment',
      'Civil construction can be expensive',
      'Water availability may change seasonally'
    ],
    links: [
      { label: 'Ministry of New and Renewable Energy', url: 'https://mnre.gov.in/' },
      { label: 'Central Electricity Authority', url: 'https://cea.nic.in/' }
    ]
  }
];

const schemesFallback = [
  {
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    summary: 'A Government of India initiative supporting eligible residential households in adopting rooftop solar electricity systems.',
    link: 'https://pmsuryaghar.gov.in/',
    note: 'Check the official portal for current subsidy amounts, eligibility, registered vendors and application procedures.'
  },
  {
    name: 'Ministry of New and Renewable Energy',
    summary: 'The central government ministry responsible for policies, programmes and initiatives relating to renewable energy in India.',
    link: 'https://mnre.gov.in/offerings',
    note: 'Explore official renewable-energy schemes, guidelines and programme updates.'
  },
  {
    name: 'PM-KUSUM Scheme',
    summary: 'A scheme promoting solar energy solutions in the agricultural sector, including solar pumps and decentralised solar power projects.',
    link: 'https://mnre.gov.in/',
    note: 'Check the latest scheme guidelines and state-level implementation details.'
  }
];

export default function Awareness() {
  const [resources, setResources] = useState(fallback);
  const [schemes, setSchemes] = useState(schemesFallback);

  useEffect(() => {
    api.get('/content/resources')
      .then(r => {
        if (r.data.resources?.length) {
          setResources(r.data.resources);
        }
      })
      .catch(() => {});

    api.get('/content/schemes')
      .then(r => {
        if (r.data.schemes?.length) {
          setSchemes(r.data.schemes);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="page awareness-page">

      <div className="page-title awareness-title">
        <div className="eyebrow green-text">
          LEARN • COMPARE • ACT
        </div>

        <h1>Renewable Energy Awareness Hub</h1>

        <p>
          Discover renewable energy technologies, understand their benefits
          and explore how sustainable energy can transform our communities.
        </p>
      </div>

      <div className="awareness-intro">
        <div className="awareness-intro-icon">
          <BookOpen size={30} />
        </div>

        <div>
          <h2>Why renewable energy matters</h2>
          <p>
            Renewable energy comes from naturally replenished resources.
            Solar, wind, biomass and hydropower can help reduce dependence
            on fossil fuels, support energy security and create a cleaner
            environment.
          </p>
        </div>
      </div>

      <div className="awareness-section-heading">
        <div className="eyebrow green-text">EXPLORE TECHNOLOGIES</div>
        <h2>Types of renewable energy</h2>
        <p>
          Understand how each energy source works and where it can be used.
        </p>
      </div>

      <div className="resource-grid">
        {resources.map(item => {
          const Icon = icons[item.icon] || Sun;
          const extra = fallback.find(x => x.id === item.id);
          const links = extra?.links || [];

          return (
            <article className="panel resource-card" key={item.id}>

              <div className="resource-top">
                <div className="resource-icon">
                  <Icon size={30} />
                </div>
                <span className="pill">{item.category}</span>
              </div>

              <h2>{item.title}</h2>

              <p className="resource-description">
                {item.description}
              </p>

              <div className="resource-columns">
                <div>
                  <b className="green-text">Key Benefits</b>
                  {item.benefits?.map(x => (
                    <span key={x}>
                      <CheckCircle2 size={16} /> {x}
                    </span>
                  ))}
                </div>

                <div>
                  <b className="muted-text">Things to Consider</b>
                  {item.considerations?.map(x => (
                    <span key={x}>• {x}</span>
                  ))}
                </div>
              </div>

              <div className="resource-links">
                <b>Explore Further</b>

                {links.map(link => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.label}
                    <ExternalLink size={15} />
                  </a>
                ))}
              </div>

            </article>
          );
        })}
      </div>

      <section id="schemes" className="scheme-section awareness-schemes">

        <div className="section-heading">
          <div>
            <div className="eyebrow green-text">
              GOVERNMENT INITIATIVES
            </div>

            <h2>Government schemes and subsidies</h2>

            <p>
              Discover initiatives that encourage households,
              farmers and communities to adopt renewable energy.
            </p>
          </div>

          <ShieldCheck size={34} />
        </div>

        {schemes.map((s, i) => (
          <div className="panel scheme-row" key={s.name}>

            <div className="scheme-row-icon">
              {i === 0 ? <Sun size={27} /> : <ShieldCheck size={27} />}
            </div>

            <div className="scheme-content">
              <h3>{s.name}</h3>

              <p>{s.summary}</p>

              <small>{s.note}</small>

              <a
                href={s.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link awareness-external-link"
              >
                Visit official website
                <ExternalLink size={16} />
              </a>
            </div>

          </div>
        ))}
      </section>

      <section className="awareness-more">
        <div>
          <div className="eyebrow green-text">OFFICIAL RESOURCES</div>
          <h2>Continue learning</h2>
          <p>
            Explore trusted government resources for renewable energy
            information, policies and technical guidance.
          </p>
        </div>

        <div className="awareness-more-links">
          <a href="https://mnre.gov.in/" target="_blank" rel="noopener noreferrer">
            Ministry of New and Renewable Energy <ExternalLink size={16} />
          </a>

          <a href="https://pmsuryaghar.gov.in/" target="_blank" rel="noopener noreferrer">
            National Rooftop Solar Portal <ExternalLink size={16} />
          </a>

          <a href="https://niwe.res.in/" target="_blank" rel="noopener noreferrer">
            National Institute of Wind Energy <ExternalLink size={16} />
          </a>

          <a href="https://www.beeindia.gov.in/" target="_blank" rel="noopener noreferrer">
            Bureau of Energy Efficiency <ExternalLink size={16} />
          </a>
        </div>
      </section>

      <div className="source-note awareness-disclaimer">
        Educational information only. Scheme eligibility, subsidy amounts
        and technical requirements may change. Always verify details with
        the relevant official authority before applying or investing.
      </div>

    </div>
  );
}
