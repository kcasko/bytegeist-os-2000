import { Memories } from './Memories/Memories'
import { ByteWire } from './ByteWire/ByteWire'
import { Recovery } from './Recovery/Recovery'
import { useContext, useState } from 'react'
import { ByteWireSession } from './ByteWire/session'
import type { AppId } from '../core/windows/windowReducer'
import { About, Award, Projects, Skills } from './Portfolio/Portfolio'
import { award, links } from '../content/portfolio'
import { Icon } from '../core/system/Icon'
import { InfectionActivity } from '../game/effects/InfectionActivity'
import { Downloads } from './ByteWire/Downloads'
import { Commander } from './Commander/Commander'
import { DisplayProperties, Notepad, Run } from './Shell/ShellApps'
export function AppContent({ id, open }: { id: AppId; open: (id: AppId) => void }) {
  const bytewire = useContext(ByteWireSession)
  const [hintDismissed, setHintDismissed] = useState(false)
  if (id === 'welcome') return <>
    <section className="hire-bar" aria-label="For recruiters and hiring managers"><button className="award-ribbon" onClick={() => open('award')}><span className="award-ribbon-mark" aria-hidden="true">WINNER</span><span><strong>{award.placement} · {award.competition}</strong><small>{award.summary} · View the award</small></span></button><p><strong>Hiring for IT support, help desk, systems administration, or cloud support?</strong> Skip the desktop: everything you need is one click away.</p><div className="hire-links"><a href={links.resume} target="_blank" rel="noreferrer">Résumé (PDF)</a><a href={links.recruiter}>Recruiter-friendly portfolio</a><a href={links.email}>Email {links.emailAddress}</a><a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={links.github} target="_blank" rel="noreferrer">GitHub ↗</a></div></section>
    <nav className="portfolio-shortcuts" aria-label="Portfolio sections"><button onClick={() => open('about')}>About Me</button><button onClick={() => open('skills')}>Skills</button><button onClick={() => open('projects')}>Projects</button><span className="fun-fact-shortcut" data-tooltip-dismissed={hintDismissed} onMouseEnter={() => setHintDismissed(false)}><button aria-describedby="webtv-discovery-hint" onFocus={() => setHintDismissed(false)} onKeyDown={event => { if (event.key === 'Escape') setHintDismissed(true) }} onClick={() => open('memories')}>Discover my first internet</button><small role="tooltip" id="webtv-discovery-hint">An interactive trip back to WebTV</small></span></nav>
    <div className="welcome-banner"><div className="brand-mark" aria-hidden="true">bg</div><div><small>YOUR COMPUTER. MY PORTFOLIO.</small><h1>ByteGeist <span>OS 2000</span><span className="sr-only">: Keith Casko, IT support, systems and cloud portfolio</span></h1><p>Professional Edition · Unprofessional nostalgia.</p></div></div>
    <div className="welcome-layout"><aside><strong>Getting started</strong><p>Take a look around.</p><span>01 / Explore projects</span><span>02 / Meet the operator</span><span>03 / Question that download</span><div className="system-stamp">BUILD 0003<br />INVESTIGATE / RECOVER</div></aside><div><h2>Welcome to my corner of the internet.</h2><p>I'm Keith. My internet story started with WebTV, Talk City, and terrible HTML pages. Computers stayed my passion through a bakery career; now I'm studying software engineering.</p><p>Try ByteWire, my optional malware recovery game. Investigate a fictional incident, fix the cause, and verify recovery.</p><div className="launch-list"><button onClick={() => open('projects')}><Icon kind="folder" /><span><strong>Explore My Projects</strong><small>Cloud apps, systems & troubleshooting</small></span><b>›</b></button><button onClick={() => open('about')}><Icon kind="person" /><span><strong>Meet the operator</strong><small>WebTV, mIRC, and a career change at 46</small></span><b>›</b></button><button onClick={() => open('bytewire')}><Icon kind="wire" /><span><strong>Open ByteWire</strong><small>Simulated P2P client · Inspect before you trust</small></span><b>›</b></button></div><p className="tip">TIP: Drag a window by its title bar. Just like the old days. <a href="https://github.com/kcasko/bytegeist-os-2000" target="_blank" rel="noreferrer">Portfolio source ↗</a></p></div></div>
  </>
  if (id === 'award') return <Award />
  if (id === 'memories') return <Memories />
  if (id === 'projects') return <Projects />
  if (id === 'about') return <About />
  if (id === 'skills') return <Skills />
  if (id === 'bytewire') return <ByteWire key={bytewire?.revision} open={open} />
  if (id === 'downloads') return <Downloads key={bytewire?.revision} open={open} />
  if (id === 'commander') return <Commander />
  if (id === 'notepad') return <Notepad />
  if (id === 'display') return <DisplayProperties />
  if (id === 'run') return <Run open={open} />
  if (id === 'infection') return <InfectionActivity open={open} />
  return <Recovery id={id} open={open} />
}
