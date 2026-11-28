import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import App from '../src/App'

it('puts recruiter essentials on the Welcome window without exploring the desktop', () => {
  render(<App />)
  const bar = within(screen.getByRole('dialog', { name: 'Welcome', exact: true })).getByRole('region', { name: 'For recruiters and hiring managers' })
  expect(within(bar).getByRole('link', { name: 'Résumé (PDF)' })).toHaveAttribute('href', 'https://casko.dev/assets/resume/Keith_Casko_IT_Cloud_Resume.pdf')
  expect(within(bar).getByRole('link', { name: 'Recruiter-friendly portfolio' })).toHaveAttribute('href', 'https://casko.dev/recruiter.html')
  expect(within(bar).getByRole('link', { name: 'Email keith@casko.dev' })).toHaveAttribute('href', 'mailto:keith@casko.dev')
  expect(within(bar).getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/keith-casko/')
  expect(within(bar).getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/kcasko')
  // All five winners received the same award; never imply a rank.
  expect(bar.querySelector('.award-ribbon-mark')).toHaveTextContent('WINNER')
  expect(within(bar).queryByText(/top 5|5th|fifth/i)).toBeNull()
})

it('keeps the recruiter view one click away from anywhere on the desktop', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'Skip the desktop: open the recruiter-friendly portfolio' })).toHaveAttribute('href', 'https://casko.dev/recruiter.html')
  expect(within(screen.getByRole('contentinfo', { name: 'Desktop taskbar' })).getByRole('link', { name: 'Recruiter view' })).toHaveAttribute('href', 'https://casko.dev/recruiter.html')
})

it('shows the AWS award with certificate, immutable release, competition edition and accurate hosting history', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: /Winner · AWS Student Builder Challenge 2026/ }))
  const win = screen.getByRole('dialog', { name: 'AWS Award', exact: true })
  expect(within(win).getByRole('heading', { level: 1 })).toHaveTextContent('Winner. AWS Student Builder Challenge 2026.')
  expect(within(win).getByRole('img', { name: /Hackathon Winner, AWS Student Builder Challenge 2026/ })).toHaveAttribute('src', '/awards/aws-student-builder-2026-winner-certificate.webp')
  expect(within(win).getByRole('link', { name: /Official results on AWS Builder Center/ })).toHaveAttribute('href', 'https://builder.aws.com/build/hackathons/3bff5627-ef21-3bfc-acfc-fce21d39a4f6/aws-student-builder-challenge-build-your-tech-superpower?tab=winners')
  expect(within(win).getByText(/one of five winners .* not a ranking/)).toBeInTheDocument()
  expect(within(win).queryByText(/5th|fifth/i)).toBeNull()
  expect(within(win).getByRole('link', { name: 'Certificate PDF ↗' })).toHaveAttribute('href', '/awards/aws-student-builder-2026-winner-certificate.pdf')
  expect(within(win).getByRole('link', { name: /Immutable release v1.0.0-hackathon/ })).toHaveAttribute('href', 'https://github.com/kcasko/bytegeist-os-2000/releases/tag/v1.0.0-hackathon')
  expect(within(win).getByRole('link', { name: /Original competition edition on AWS/ })).toHaveAttribute('href', 'https://main.d17okimdsll7tw.amplifyapp.com/')
  expect(within(win).getByText(/Originally developed and deployed on AWS Amplify .*one of five winners.* self-hosted using Docker, Nginx, Gitea, and Woodpecker CI\/CD\./)).toBeInTheDocument()
})

it('opens the award from its desktop shortcut and lists the infrastructure project', async () => {
  const user = userEvent.setup()
  render(<App />)
  const desktop = screen.getByRole('navigation', { name: 'Desktop applications' })
  await user.dblClick(within(desktop).getByRole('button', { name: 'AWS Award' }))
  expect(screen.getByRole('dialog', { name: 'AWS Award', exact: true })).toBeVisible()
  await user.dblClick(within(desktop).getByRole('button', { name: 'My Projects' }))
  const projects = screen.getByRole('dialog', { name: 'My Projects', exact: true })
  expect(within(projects).getByRole('heading', { name: 'ByteGeist Infrastructure Lab' })).toBeInTheDocument()
  expect(within(projects).getByText(/personal lab, not an employer production environment/)).toBeInTheDocument()
})

it('lists the verified Storm Signal and Chain of Custody projects with honest links', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.dblClick(within(screen.getByRole('navigation', { name: 'Desktop applications' })).getByRole('button', { name: 'My Projects' }))
  const projects = screen.getByRole('dialog', { name: 'My Projects', exact: true })
  expect(within(projects).getByRole('heading', { name: 'Storm Signal' })).toBeInTheDocument()
  expect(within(projects).getByRole('link', { name: 'Open live app ↗' })).toHaveAttribute('href', 'https://d3p9tcn7282g7r.cloudfront.net/')
  expect(within(projects).getByRole('heading', { name: 'Chain of Custody' })).toBeInTheDocument()
  // Chain of Custody was torn down after its live run, so its link is the write-up, not a "live" app.
  expect(within(projects).getByRole('link', { name: 'Read the write-up ↗' })).toHaveAttribute('href', expect.stringContaining('builder.aws.com/project/'))
  expect(within(projects).getByText(/model refused before reaching the backend/)).toBeInTheDocument()
})

it('groups featured projects ahead of smaller AWS builds and names each competition honestly', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.dblClick(within(screen.getByRole('navigation', { name: 'Desktop applications' })).getByRole('button', { name: 'My Projects' }))
  const projects = screen.getByRole('dialog', { name: 'My Projects', exact: true })
  const headings = within(projects).getAllByRole('heading').map(h => h.textContent)
  expect(headings.indexOf('Featured projects')).toBeLessThan(headings.indexOf('ByteGeist Support Lab'))
  expect(headings.indexOf('Windows Server Homelab')).toBeLessThan(headings.indexOf('More AWS builds'))
  for (const name of ['AccessPath', 'FreshTrack', 'Evil Genius']) expect(headings.indexOf(name)).toBeGreaterThan(headings.indexOf('More AWS builds'))
  expect(within(projects).getByText(/126 of 127 Node tests/)).toBeInTheDocument()
  expect(within(projects).queryByText(/winner/i)).toBeNull()
})

it('lists every AWS Builder Center entry with exactly one win', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: /Winner · AWS Student Builder Challenge 2026/ }))
  const win = screen.getByRole('dialog', { name: 'AWS Award', exact: true })
  const entries = within(win).getAllByRole('listitem').filter(li => li.closest('.hackathon-list'))
  expect(entries).toHaveLength(8)
  expect(entries.filter(li => /Winner/.test(li.textContent ?? ''))).toHaveLength(1)
  expect(within(win).getByRole('link', { name: /AWS Builder Center profile/ })).toHaveAttribute('href', 'https://builder.aws.com/community/@kcasko')
  expect(within(win).getByRole('link', { name: /AWS Certified Cloud Practitioner/ })).toHaveAttribute('href', expect.stringContaining('credly.com'))
})
