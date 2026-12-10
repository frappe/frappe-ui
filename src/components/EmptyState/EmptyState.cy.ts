import EmptyState from './EmptyState.vue'
import { h } from 'vue'

const root = '[data-slot="empty-state"]'

describe('<EmptyState />', () => {
  it('renders only a title by default, in a dashed outline box', () => {
    cy.mount(EmptyState, { props: { title: 'No activity yet' } })
    cy.get(root)
      .should('have.attr', 'data-variant', 'outline')
      .and('have.class', 'border-dashed')
    cy.get('[data-slot="title"]').should('have.text', 'No activity yet')
    cy.get('[data-slot="icon"]').should('not.exist')
    cy.get('[data-slot="description"]').should('not.exist')
    cy.get('[data-slot="actions"]').should('not.exist')
    cy.get('h1, h2, h3, h4, h5, h6').should('not.exist')
  })

  it('renders the description and actions', () => {
    cy.mount(EmptyState, {
      props: { title: 'No backups yet', description: 'Runs tonight.' },
      slots: { actions: () => h('button', 'Back up now') },
    })
    cy.get('[data-slot="description"]').should('have.text', 'Runs tonight.')
    cy.get('[data-slot="actions"] button').should('have.text', 'Back up now')
  })

  it('shows a lucide icon string, hidden from screen readers', () => {
    cy.mount(EmptyState, { props: { title: 'x', icon: 'lucide-search' } })
    cy.get('[data-slot="icon"]')
      .should('have.attr', 'aria-hidden', 'true')
      .find('.lucide-search')
      .should('exist')
  })

  it('shows a component icon', () => {
    const Icon = { render: () => h('svg', { 'data-test': 'svg' }) }
    cy.mount(EmptyState, { props: { title: 'x', icon: Icon } })
    cy.get('[data-slot="icon"] [data-test="svg"]').should('exist')
  })

  it('shows an emoji icon', () => {
    cy.mount(EmptyState, { props: { title: 'x', icon: '📦' } })
    cy.get('[data-slot="icon"]').should('have.text', '📦')
  })

  it('draws no circle for an unsupported icon string', () => {
    cy.mount(EmptyState, { props: { title: 'x', icon: 'database' } })
    cy.get('[data-slot="icon"]').should('not.exist')
    cy.contains('database').should('not.exist')
  })

  it('the #icon slot replaces the icon content', () => {
    cy.mount(EmptyState, {
      props: { title: 'x', icon: 'lucide-search' },
      slots: { icon: () => h('b', 'AB') },
    })
    cy.get('[data-slot="icon"]').should('have.text', 'AB')
    cy.get('.lucide-search').should('not.exist')
  })

  it('ghost has no border', () => {
    cy.mount(EmptyState, { props: { title: 'x', variant: 'ghost' } })
    cy.get(root)
      .should('have.attr', 'data-variant', 'ghost')
      .and('not.have.class', 'border-dashed')
      .and('not.have.class', 'border')
  })
})
