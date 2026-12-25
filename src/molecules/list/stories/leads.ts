// Lead records shared by the Table page's Leads example and the List page's
// responsive table, so both show the same people and companies.
import face1 from './assets/face-1.png'
import face4 from './assets/face-4.png'
import face5 from './assets/face-5.png'
import face7 from './assets/face-7.png'
import face9 from './assets/face-9.png'
import face11 from './assets/face-11.png'
import gumroad from './assets/logo-gumroad.png'
import attentive from './assets/logo-attentive.png'
import evergreen from './assets/logo-evergreen.png'
import dropbox from './assets/logo-dropbox.png'
import hourglass from './assets/logo-hourglass.png'
import miro from './assets/logo-miro.png'
import zapier from './assets/logo-zapier.png'
import figma from './assets/logo-figma.png'
import onePassword from './assets/logo-1password.png'
import cooper from './assets/logo-cooper.png'

export type Status =
  | 'Open'
  | 'Contacted'
  | 'Nurture'
  | 'Qualified'
  | 'Unqualified'
  | 'Junk'

export const statusDot: Record<Status, string> = {
  Open: 'bg-surface-gray-6',
  Contacted: 'bg-surface-amber-6',
  Nurture: 'bg-surface-blue-6',
  Qualified: 'bg-surface-green-6',
  Unqualified: 'bg-surface-red-6',
  Junk: 'bg-surface-violet-6',
}

export const leads = [
  {
    name: '1',
    person: 'Jenny Wilson',
    face: face9,
    org: 'Gumroad',
    logo: gumroad,
    status: 'Open' as Status,
    modified: '2 days ago',
    days: 2,
  },
  {
    name: '2',
    person: 'Mariana Rodriguez',
    face: face5,
    org: 'Attentive',
    logo: attentive,
    status: 'Contacted' as Status,
    modified: '1 week ago',
    days: 7,
  },
  {
    name: '3',
    person: 'Sophie Chen',
    face: face11,
    org: 'Evergreen',
    logo: evergreen,
    status: 'Nurture' as Status,
    modified: '3 days ago',
    days: 3,
  },
  {
    name: '4',
    person: 'David Lee',
    face: face7,
    org: 'Dropbox',
    logo: dropbox,
    status: 'Qualified' as Status,
    modified: '4 days ago',
    days: 4,
  },
  {
    name: '5',
    person: 'Maria Gomez',
    face: face5,
    org: 'Hourglass',
    logo: hourglass,
    status: 'Unqualified' as Status,
    modified: '5 days ago',
    days: 5,
  },
  {
    name: '6',
    person: 'Anika Sharma',
    face: face5,
    org: 'Miro',
    logo: miro,
    status: 'Nurture' as Status,
    modified: '6 days ago',
    days: 6,
  },
  {
    name: '7',
    person: 'Liam Brown',
    face: face4,
    org: 'Zapier',
    logo: zapier,
    status: 'Junk' as Status,
    modified: '1 week ago',
    days: 7,
  },
  {
    name: '8',
    person: 'Daniel Kim',
    face: face11,
    org: 'Figma',
    logo: figma,
    status: 'Contacted' as Status,
    modified: '1 week ago',
    days: 7,
  },
  {
    name: '9',
    person: 'Nina Lee',
    face: face5,
    org: '1password',
    logo: onePassword,
    status: 'Open' as Status,
    modified: '8 days ago',
    days: 8,
  },
  {
    name: '10',
    person: 'Avery Clark',
    face: face1,
    org: 'Cooper',
    logo: cooper,
    status: 'Qualified' as Status,
    modified: '9 days ago',
    days: 9,
  },
]
