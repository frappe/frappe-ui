import FilesPage from './pages/FilesPage.vue'
import FilePreview from './pages/FilePreview.vue'
import DocumentPage from './pages/DocumentPage.vue'

export default [
  {
    path: '/',
    name: 'personal',
    component: FilesPage,
    props: { destination: 'personal' },
  },
  {
    path: '/shared-with-me',
    name: 'shared',
    component: FilesPage,
    props: { destination: 'shared' },
  },
  {
    path: '/recent',
    name: 'recent',
    component: FilesPage,
    props: { destination: 'recent' },
  },
  {
    path: '/starred',
    name: 'starred',
    component: FilesPage,
    props: { destination: 'starred' },
  },
  {
    path: '/trash',
    name: 'trash',
    component: FilesPage,
    props: { destination: 'trash' },
  },
  {
    path: '/f/:id/:slug?',
    name: 'folder',
    component: FilesPage,
    props: (r: any) => ({ destination: 'folder', folderId: r.params.id }),
  },
  { path: '/file/:id', name: 'file', component: FilePreview, props: true },
  { path: '/doc/:id', name: 'doc', component: DocumentPage, props: true },
]
