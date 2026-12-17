import { h, ref } from 'vue'
import Kanban from './Kanban.vue'
import type { KanbanColumn, KanbanItem, KanbanMove } from './types'

const columns: KanbanColumn[] = [
  { value: 'todo', label: 'Todo', color: 'gray' },
  { value: 'doing', label: 'Doing', color: 'amber' },
  { value: 'done', label: 'Done', icon: 'lucide-check' },
]

function makeItems(): KanbanItem[] {
  return [
    { id: 'a', title: 'Write the brief', subtitle: 'Asha', stage: 'todo' },
    { id: 'b', title: 'Pick the venue', stage: 'todo' },
    { id: 'c', title: 'Book flights', stage: 'doing' },
  ]
}

interface MountOptions {
  items?: KanbanItem[]
  vModel?: boolean
  loading?: boolean
  disabled?: boolean
  slots?: Record<string, (props: any) => any>
}

// Mounts a board in a sized box and records what it emits.
function mountBoard(options: MountOptions = {}) {
  const items = ref(options.items ?? makeItems())
  const moves: KanbanMove[] = []
  const activated: KanbanItem[] = []
  cy.mount({
    render: () =>
      h('div', { style: 'height: 480px; width: 900px' }, [
        h(
          Kanban,
          {
            columns,
            groupBy: 'stage',
            itemKey: 'id',
            items: items.value,
            loading: options.loading,
            disabled: options.disabled,
            ...(options.vModel
              ? { 'onUpdate:items': (v: KanbanItem[]) => (items.value = v) }
              : {}),
            onMove: (m: KanbanMove) => moves.push(m),
            onActivate: (i: KanbanItem) => activated.push(i),
          },
          options.slots,
        ),
      ]),
  })
  return { items, moves, activated }
}

const card = (key: string) => `[data-slot="kanban-card"][data-key="${key}"]`
const column = (label: string) =>
  `[data-slot="kanban-column"][aria-label="${label}"]`

// Retries until the column shows exactly these cards, in order.
function expectKeys(label: string, keys: string[]) {
  cy.get(column(label)).should(($column) => {
    const cards = $column[0].querySelectorAll<HTMLElement>(
      '[data-slot="kanban-card"]',
    )
    expect(Array.from(cards, (el) => el.dataset.key)).to.deep.equal(keys)
  })
}

// Presses a card, moves the pointer to (x, y) in steps, and releases it.
function dragTo(key: string, target: () => { x: number; y: number }) {
  cy.get(card(key)).then(($card) => {
    const r = $card[0].getBoundingClientRect()
    const start = { x: r.left + 20, y: r.top + 10 }
    cy.wrap($card).trigger('pointerdown', {
      pointerType: 'mouse',
      button: 0,
      clientX: start.x,
      clientY: start.y,
    })
    cy.window().then(async (win) => {
      const end = target()
      for (let i = 1; i <= 8; i++) {
        win.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: start.x + ((end.x - start.x) * i) / 8,
            clientY: start.y + ((end.y - start.y) * i) / 8,
          }),
        )
        await new Promise((r) => win.requestAnimationFrame(r))
      }
    })
    cy.get('[data-slot="kanban-drag-preview"]').should('exist')
    cy.window().then((win) => win.dispatchEvent(new PointerEvent('pointerup')))
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
  })
}

// Sends a key to whatever has focus, as a real keydown would.
function press(key: string) {
  cy.document().then((doc) =>
    doc.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    ),
  )
}

function below(key: string) {
  return () => {
    const r = document.querySelector(card(key))!.getBoundingClientRect()
    return { x: r.left + 20, y: r.bottom + 4 }
  }
}

function above(key: string) {
  return () => {
    const r = document.querySelector(card(key))!.getBoundingClientRect()
    return { x: r.left + 20, y: r.top + 2 }
  }
}

describe('<Kanban />', () => {
  it('groups items into columns and counts each, zero included', () => {
    mountBoard()
    expectKeys('Todo', ['a', 'b'])
    expectKeys('Doing', ['c'])
    cy.get(`${column('Done')} [data-slot="kanban-column-count"]`).should(
      'have.text',
      '0',
    )
    cy.get(`${column('Done')} [data-slot="kanban-empty"]`).should(
      'contain',
      'No items',
    )
    cy.get(card('a'))
      .should('contain', 'Write the brief')
      .and('contain', 'Asha')
  })

  it('puts a class passed to it on the board', () => {
    cy.mount(Kanban, {
      props: { columns, groupBy: 'stage', items: [] },
      attrs: { class: 'my-board' },
    })
    cy.get('[data-slot="kanban"]').should('have.class', 'my-board')
  })

  it('shows the empty slot in every column when there are no items', () => {
    mountBoard({
      items: [],
      slots: { empty: ({ column }) => h('p', `Nothing in ${column.label}`) },
    })
    cy.get('[data-slot="kanban-empty"]').should('have.length', 3)
    cy.contains('Nothing in Doing').should('exist')
  })

  it('renders the card, header and footer slots', () => {
    mountBoard({
      slots: {
        card: ({ item, index }) => h('b', `${index}:${item.title}`),
        'column-header': ({ column, items }) =>
          h('h4', `${column.label} (${items.length})`),
        'column-footer': ({ column }) => h('button', `Add to ${column.label}`),
      },
    })
    cy.get(card('b')).should('have.text', '1:Pick the venue')
    cy.contains('h4', 'Todo (2)').should('exist')
    cy.contains('button', 'Add to Done').should('exist')
  })

  it('clamps a long title to two lines', () => {
    mountBoard({
      items: [{ id: 'x', title: 'word '.repeat(80), stage: 'todo' }],
    })
    cy.get(`${card('x')} [data-slot="kanban-card-title"]`).then(($t) => {
      const lineHeight = parseFloat(getComputedStyle($t[0]).lineHeight)
      expect($t[0].getBoundingClientRect().height).to.be.at.most(
        lineHeight * 2 + 1,
      )
    })
  })

  it('moves a card to another column and emits where it landed', () => {
    const { moves, items } = mountBoard({ vModel: true })
    dragTo('a', below('c'))
    expectKeys('Doing', ['c', 'a'])
    expectKeys('Todo', ['b'])
    cy.then(() => {
      expect(moves).to.have.length(1)
      expect(moves[0]).to.deep.include({ from: 'todo', to: 'doing', index: 1 })
      expect(moves[0].item.stage).to.equal('todo')
      expect(items.value.find((i) => i.id === 'a')!.stage).to.equal('doing')
    })
  })

  it('reorders a card inside its column', () => {
    const { moves } = mountBoard({ vModel: true })
    dragTo('b', above('a'))
    expectKeys('Todo', ['b', 'a'])
    cy.then(() =>
      expect(moves[0]).to.deep.include({ from: 'todo', to: 'todo', index: 0 }),
    )
  })

  it('drops into an empty column', () => {
    mountBoard({ vModel: true })
    dragTo('c', () => {
      const r = document.querySelector(column('Done'))!.getBoundingClientRect()
      return { x: r.left + 40, y: r.top + 80 }
    })
    expectKeys('Done', ['c'])
    cy.get(`${column('Done')} [data-slot="kanban-column-count"]`).should(
      'have.text',
      '1',
    )
  })

  it('never writes to the objects it was given', () => {
    const items = makeItems()
    mountBoard({ items, vModel: true })
    dragTo('a', below('c'))
    expectKeys('Doing', ['c', 'a'])
    cy.then(() => expect(items[0].stage).to.equal('todo'))
  })

  it('shows a dashed slot in place while a card is lifted', () => {
    mountBoard()
    cy.get(card('a')).trigger('pointerdown', {
      pointerType: 'mouse',
      button: 0,
      clientX: 40,
      clientY: 60,
    })
    cy.window().then((win) =>
      win.dispatchEvent(
        new PointerEvent('pointermove', { clientX: 60, clientY: 80 }),
      ),
    )
    cy.get(`${card('a')}[data-dragging]`)
      .should('have.class', 'border-dashed')
      .and('be.empty')
    cy.get('[data-slot="kanban-drag-preview"]').should(
      'contain',
      'Write the brief',
    )
    cy.window().then((win) =>
      win.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    )
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
    cy.get(`${card('a')}[data-dragging]`).should('not.exist')
  })

  it('activates a card on click, and not after a drag', () => {
    const { activated } = mountBoard({ vModel: true })
    cy.get(card('b')).click()
    cy.then(() => expect(activated.map((i) => i.id)).to.deep.equal(['b']))
    dragTo('a', below('c'))
    cy.get(card('a')).click()
    cy.then(() => expect(activated.map((i) => i.id)).to.deep.equal(['b', 'a']))
  })

  it('moves a card with the keyboard', () => {
    const { moves } = mountBoard({ vModel: true })
    cy.get(card('a')).focus()
    press(' ')
    cy.get(card('a')).should('have.attr', 'data-state', 'keyboard')
    cy.get('[role="status"]').should('contain', 'Picked up Write the brief')
    press('ArrowRight')
    cy.get('[role="status"]').should('have.text', 'Doing, position 1 of 2.')
    cy.focused().should('have.attr', 'data-key', 'a')
    expectKeys('Doing', ['a', 'c'])
    press('ArrowDown')
    expectKeys('Doing', ['c', 'a'])
    press(' ')
    cy.focused().should('have.attr', 'data-key', 'a')
    cy.get(card('a')).should('not.have.attr', 'data-state')
    cy.then(() =>
      expect(moves[0]).to.deep.include({ from: 'todo', to: 'doing', index: 1 }),
    )
  })

  it('puts a keyboard-held card back on Escape', () => {
    const { moves } = mountBoard({ vModel: true })
    cy.get(card('a')).focus()
    press(' ')
    press('ArrowRight')
    cy.focused().should('have.attr', 'data-key', 'a')
    press('ArrowRight')
    expectKeys('Done', ['a'])
    cy.focused().should('have.attr', 'data-key', 'a')
    press('Escape')
    expectKeys('Todo', ['a', 'b'])
    cy.get('[role="status"]').should('contain', 'Move cancelled')
    cy.then(() => expect(moves).to.have.length(0))
  })

  it('moves focus between cards with the arrows, and activates on Enter', () => {
    const { activated } = mountBoard()
    cy.get(card('a')).focus()
    press('ArrowDown')
    cy.focused().should('have.attr', 'data-key', 'b')
    press('ArrowRight')
    cy.focused().should('have.attr', 'data-key', 'c')
    press('Enter')
    cy.then(() => expect(activated.map((i) => i.id)).to.deep.equal(['c']))
  })

  it('with :items alone, shows the move and leaves the data to the caller', () => {
    const { moves, items } = mountBoard()
    dragTo('a', below('c'))
    expectKeys('Doing', ['c', 'a'])
    cy.then(() => {
      expect(moves).to.have.length(1)
      expect(items.value.find((i) => i.id === 'a')!.stage).to.equal('todo')
    })
  })

  it('disabled: no drag, no keyboard pick-up, cards still activate', () => {
    const { moves, activated } = mountBoard({ disabled: true })
    cy.get('[data-slot="kanban"]').should('have.attr', 'data-disabled')
    cy.get(card('a')).trigger('pointerdown', {
      pointerType: 'mouse',
      button: 0,
      clientX: 40,
      clientY: 60,
    })
    cy.window().then((win) =>
      win.dispatchEvent(
        new PointerEvent('pointermove', { clientX: 400, clientY: 80 }),
      ),
    )
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
    cy.window().then((win) => win.dispatchEvent(new PointerEvent('pointerup')))
    cy.get(card('a')).focus()
    press(' ')
    cy.get(card('a')).should('not.have.attr', 'data-state')
    cy.get(card('a')).click()
    cy.then(() => {
      expect(moves).to.have.length(0)
      expect(activated.map((i) => i.id)).to.deep.equal(['a'])
    })
  })

  it('loading: skeleton cards and no counts', () => {
    mountBoard({ loading: true })
    cy.get('[data-slot="kanban"]').should('have.attr', 'aria-busy', 'true')
    cy.get('[data-slot="kanban-loading"]').should('have.length', 3)
    cy.get('[data-slot="kanban-card"]').should('not.exist')
    cy.get('[data-slot="kanban-column-count"]').should('not.exist')
  })

  it('keeps 250 cards in one column, scrolling inside the column', () => {
    const many = Array.from({ length: 250 }, (_, i) => ({
      id: `m${i}`,
      title: `Task ${i + 1}`,
      stage: 'todo',
    }))
    mountBoard({ items: many })
    cy.get(`${column('Todo')} [data-slot="kanban-column-count"]`).should(
      'have.text',
      '250',
    )
    cy.get(`${column('Todo')} [data-slot="scroll-area-viewport"]`).then(($v) =>
      expect($v[0].scrollHeight).to.be.greaterThan($v[0].clientHeight),
    )
    cy.get('[data-slot="kanban"]').then(($b) =>
      expect($b[0].scrollHeight).to.equal($b[0].clientHeight),
    )
  })

  it('fits five columns in 1200px and scrolls sideways past that', () => {
    cy.viewport(1440, 900)
    const five = [
      ...columns,
      { value: 'review', label: 'Review' },
      { value: 'shipped', label: 'Shipped' },
    ]
    cy.mount({
      render: () =>
        h('div', { style: 'height: 400px; width: 1160px' }, [
          h(Kanban, { columns: five, groupBy: 'stage', items: [] }),
        ]),
    })
    cy.get('[data-slot="kanban"]').then(($b) =>
      expect($b[0].scrollWidth).to.equal($b[0].clientWidth),
    )
    cy.mount({
      render: () =>
        h('div', { style: 'height: 400px; width: 800px' }, [
          h(Kanban, { columns: five, groupBy: 'stage', items: [] }),
        ]),
    })
    cy.get('[data-slot="kanban"]').then(($b) =>
      expect($b[0].scrollWidth).to.be.greaterThan($b[0].clientWidth),
    )
  })

  it('on a phone, one column nearly fills the width and snaps', () => {
    cy.viewport(390, 700)
    cy.mount({
      render: () =>
        h('div', { style: 'height: 500px; width: 360px' }, [
          h(Kanban, { columns, groupBy: 'stage', items: [] }),
        ]),
    })
    cy.get('[data-slot="kanban"]').should(
      'have.css',
      'scroll-snap-type',
      'x mandatory',
    )
    cy.get('[data-slot="kanban-column"]')
      .first()
      .then(($c) =>
        expect($c[0].getBoundingClientRect().width).to.be.closeTo(306, 2),
      )
  })
})
