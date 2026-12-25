import { h, ref, type VNode } from 'vue'
import Kanban from './Kanban.vue'
import KanbanCard from './KanbanCard.vue'
import KanbanCards from './KanbanCards.vue'
import KanbanColumn from './KanbanColumn.vue'
import type {
  KanbanColumnProps,
  KanbanColumnSlotProps,
  KanbanItem,
  KanbanMoveEvent,
} from './types'

const columns: KanbanColumnProps[] = [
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

interface Parts {
  /** The inside of each card */
  card?: (props: { item: KanbanItem; index: number }) => VNode
  header?: (props: KanbanColumnSlotProps) => VNode
  headerActions?: (props: KanbanColumnSlotProps) => VNode
  footer?: (props: KanbanColumnSlotProps) => VNode
  empty?: (column: KanbanColumnProps) => VNode
}

// One `KanbanColumn` per column, each with the parts asked for. Without a card
// or empty part, the column renders its default cards.
function renderColumns(list: KanbanColumnProps[], parts: Parts = {}) {
  return list.map((column) =>
    h(
      KanbanColumn,
      { key: column.value, ...column },
      {
        header: parts.header,
        'header-actions': parts.headerActions,
        footer: parts.footer,
        default:
          parts.card || parts.empty
            ? () =>
                h(KanbanCards, null, {
                  default: parts.card
                    ? (p: { item: KanbanItem; index: number }) =>
                        h(KanbanCard, { item: p.item }, () => parts.card!(p))
                    : undefined,
                  empty: parts.empty ? () => parts.empty!(column) : undefined,
                })
            : undefined,
      },
    ),
  )
}

interface MountOptions {
  items?: KanbanItem[]
  vModel?: boolean
  loading?: boolean
  disabled?: boolean
  parts?: Parts
}

// Mounts a board in a sized box and records what it emits.
function mountBoard(options: MountOptions = {}) {
  const items = ref(options.items ?? makeItems())
  const moves: KanbanMoveEvent[] = []
  const activated: KanbanItem[] = []
  cy.mount(
    {
      render: () =>
        h('div', { style: 'height: 480px; width: 900px' }, [
          h(
            Kanban,
            {
              groupBy: 'stage',
              itemKey: 'id',
              items: items.value,
              loading: options.loading,
              disabled: options.disabled,
              ...(options.vModel
                ? { 'onUpdate:items': (v: KanbanItem[]) => (items.value = v) }
                : {}),
              onMove: (m: KanbanMoveEvent) => moves.push(m),
              onActivate: (i: KanbanItem) => activated.push(i),
            },
            () => renderColumns(columns, options.parts),
          ),
        ]),
    },
    // Test utils stub transitions by default; the board's slides and fades
    // are part of what is tested.
    { global: { stubs: { 'transition-group': false } } },
  )
  return { items, moves, activated }
}

// A card leaving its list stays hidden in the DOM for a frame or two.
const card = (key: string) =>
  `[data-slot="kanban-card"][data-key="${key}"]:not(.kanban-leave-active)`
const column = (label: string) =>
  `[data-slot="kanban-column"][aria-label="${label}"]`

// Retries until the column shows exactly these cards, in order.
function expectKeys(label: string, keys: string[]) {
  cy.get(column(label)).should(($column) => {
    const cards = $column[0].querySelectorAll<HTMLElement>(
      '[data-slot="kanban-card"]:not(.kanban-leave-active)',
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
    cy.get(`${column('Done')} [data-slot="kanban-empty"]`).should('not.exist')
    cy.get(card('a'))
      .should('contain', 'Write the brief')
      .and('contain', 'Asha')
  })

  it('puts a class passed to it on the board', () => {
    cy.mount(Kanban, {
      props: { groupBy: 'stage', items: [] },
      attrs: { class: 'my-board' },
      slots: { default: () => renderColumns(columns) },
    })
    cy.get('[data-slot="kanban"]').should('have.class', 'my-board')
  })

  it('shows the empty slot in every column when there are no items', () => {
    mountBoard({
      items: [],
      parts: { empty: (column) => h('p', `Nothing in ${column.label}`) },
    })
    cy.get('[data-slot="kanban-empty"]').should('have.length', 3)
    cy.contains('Nothing in Doing').should('exist')
  })

  it('renders the card, header and footer slots', () => {
    mountBoard({
      parts: {
        card: ({ item, index }) => h('b', `${index}:${item.title}`),
        header: ({ column, items }) =>
          h('h4', `${column.label} (${items.length})`),
        footer: ({ column }) => h('button', `Add to ${column.label}`),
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

  it('shows a plain slot in place while a card is lifted', () => {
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
      .should('have.class', 'bg-surface-gray-2')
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

  it('puts a pointer-held card back on Escape, in its column and place', () => {
    const { moves } = mountBoard({ vModel: true })
    cy.get(card('a')).then(($card) => {
      const r = $card[0].getBoundingClientRect()
      cy.wrap($card).trigger('pointerdown', {
        pointerType: 'mouse',
        button: 0,
        clientX: r.left + 20,
        clientY: r.top + 10,
      })
    })
    cy.window().then(async (win) => {
      const target = below('c')()
      for (let i = 0; i < 4; i++) {
        win.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: target.x,
            clientY: target.y,
          }),
        )
        await new Promise((r) => win.requestAnimationFrame(r))
      }
    })
    expectKeys('Doing', ['c', 'a'])
    cy.get('style[data-kanban-grabbing]')
      .should('exist')
      .and('contain.text', 'user-select: none')
    cy.window().then((win) =>
      win.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    )
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
    expectKeys('Todo', ['a', 'b'])
    expectKeys('Doing', ['c'])
    cy.get('style[data-kanban-grabbing]').should('not.exist')
    cy.then(() => expect(moves).to.have.length(0))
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

  it('fits four 280px columns in 1160px and scrolls sideways past that', () => {
    cy.viewport(1440, 900)
    const four: KanbanColumnProps[] = [
      ...columns,
      { value: 'review', label: 'Review' },
    ]
    const mountIn = (list: KanbanColumnProps[], columnClass?: string) =>
      cy.mount({
        render: () =>
          h('div', { style: 'height: 400px; width: 1160px' }, [
            h(Kanban, { groupBy: 'stage', items: [] }, () =>
              list.map((c) => h(KanbanColumn, { ...c, class: columnClass })),
            ),
          ]),
      })
    mountIn(four)
    cy.get('[data-slot="kanban"]').then(($b) =>
      expect($b[0].scrollWidth).to.equal($b[0].clientWidth),
    )
    const five = [...four, { value: 'shipped', label: 'Shipped' }]
    mountIn(five)
    cy.get('[data-slot="kanban"]').then(($b) =>
      expect($b[0].scrollWidth).to.be.greaterThan($b[0].clientWidth),
    )
    cy.get('[data-slot="kanban-column"]')
      .first()
      .should('have.css', 'min-width', '280px')
    // An app narrows the columns with a class on KanbanColumn.
    mountIn(five, 'min-w-52')
    cy.get('[data-slot="kanban-column"]')
      .first()
      .should('have.css', 'min-width', '208px')
    cy.get('[data-slot="kanban"]').then(($b) =>
      expect($b[0].scrollWidth).to.equal($b[0].clientWidth),
    )
  })

  it('on a phone, one column nearly fills the width and snaps', () => {
    cy.viewport(390, 700)
    cy.mount({
      render: () =>
        h('div', { style: 'height: 500px; width: 360px' }, [
          h(Kanban, { groupBy: 'stage', items: [] }, () =>
            renderColumns(columns),
          ),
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

  it('lifts a card on a touch held still for 250ms', () => {
    const { moves } = mountBoard({ vModel: true })
    cy.get(card('a')).then(($card) => {
      const r = $card[0].getBoundingClientRect()
      cy.wrap($card).trigger('pointerdown', {
        pointerType: 'touch',
        button: 0,
        clientX: r.left + 20,
        clientY: r.top + 10,
      })
    })
    cy.get(card('a')).should('have.attr', 'data-pressed')
    cy.get('[data-slot="kanban-drag-preview"]').should('exist')
    cy.get(`${card('a')}[data-dragging]`).should(
      'have.class',
      'bg-surface-gray-2',
    )
    cy.window().then((win) => win.dispatchEvent(new PointerEvent('pointerup')))
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
    expectKeys('Todo', ['a', 'b'])
    cy.then(() => expect(moves).to.have.length(0))
  })

  it('lets a touch that moves scroll instead of lifting the card', () => {
    mountBoard()
    cy.get(card('a')).trigger('pointerdown', {
      pointerType: 'touch',
      button: 0,
      clientX: 40,
      clientY: 60,
    })
    cy.window().then((win) =>
      win.dispatchEvent(
        new PointerEvent('pointermove', { clientX: 40, clientY: 90 }),
      ),
    )
    cy.wait(300)
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
    cy.get(card('a')).should('not.have.attr', 'data-pressed')
  })

  it('draws the lifted copy with the card slot', () => {
    mountBoard({
      parts: { card: ({ item }) => h('b', `Card ${item.title}`) },
    })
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
    cy.get('[data-slot="kanban-drag-preview"] b').should(
      'have.text',
      'Card Write the brief',
    )
    cy.window().then((win) =>
      win.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    )
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
  })

  it('follows the columns in screen order after they are reordered', () => {
    const order = ref(columns)
    cy.mount({
      render: () =>
        h('div', { style: 'height: 480px; width: 900px' }, [
          h(
            Kanban,
            { groupBy: 'stage', itemKey: 'id', items: makeItems() },
            () => renderColumns(order.value),
          ),
        ]),
    })
    cy.get(card('c')).focus()
    press('ArrowRight')
    // Done, to the right of Doing, is empty, so focus stays.
    cy.focused().should('have.attr', 'data-key', 'c')
    cy.then(() => (order.value = [...columns].reverse()))
    cy.get('[data-slot="kanban-column"]')
      .first()
      .should('have.attr', 'aria-label', 'Done')
    cy.get(card('c')).focus()
    press('ArrowRight')
    cy.focused().should('have.attr', 'data-key', 'a')
  })

  it('puts header actions beside the default header', () => {
    mountBoard({
      parts: {
        headerActions: ({ column, items }) =>
          h('button', `Add to ${column.label} (${items.length})`),
      },
    })
    cy.get(`${column('Todo')} [data-slot="kanban-column-header"]`)
      .should('contain', 'Todo')
      .find('[data-slot="kanban-column-actions"] button')
      .should('have.text', 'Add to Todo (2)')
    cy.get(`${column('Todo')} [data-slot="kanban-column-count"]`).should(
      'have.text',
      '2',
    )
  })

  it('fades a column top edge only once it is scrolled', () => {
    const many = Array.from({ length: 40 }, (_, i) => ({
      id: `m${i}`,
      title: `Task ${i + 1}`,
      stage: 'todo',
    }))
    mountBoard({ items: many })
    const viewport = `${column('Todo')} [data-slot="scroll-area-viewport"]`
    cy.get(viewport).should('have.css', 'mask-image', 'none')
    cy.get(viewport).scrollTo(0, 200)
    cy.get(viewport)
      .should('have.css', 'mask-image')
      .and('contain', 'linear-gradient')
    cy.get(viewport).scrollTo(0, 0)
    cy.get(viewport).should('have.css', 'mask-image', 'none')
  })

  it('fades in a card added by data, and not one put down by a drag', () => {
    const { items } = mountBoard({ vModel: true })
    const inserted: string[] = []
    cy.get('[data-slot="kanban"]').then(($board) => {
      new MutationObserver((records) => {
        for (const record of records)
          for (const node of record.addedNodes)
            if (node instanceof HTMLElement && node.tabIndex === 0)
              inserted.push(`${node.dataset.key} ${node.className}`)
      }).observe($board[0], { subtree: true, childList: true })
    })
    cy.then(() => {
      items.value = [...items.value, { id: 'n', title: 'New', stage: 'todo' }]
    })
    cy.get(card('n')).should('exist')
    cy.then(() => {
      const added = inserted.find((entry) => entry.startsWith('n '))!
      expect(added).to.contain('kanban-enter-from')
      expect(added).not.to.contain('kanban-landed')
    })
    dragTo('a', below('c'))
    expectKeys('Doing', ['c', 'a'])
    cy.then(() => {
      const dropped = inserted.filter((entry) => entry.startsWith('a ')).at(-1)
      expect(dropped).to.contain('kanban-landed')
    })
  })

  it('fills subtle columns in gray and leaves ghost columns bare', () => {
    const mountVariant = (variant?: 'ghost' | 'subtle') =>
      cy.mount({
        render: () =>
          h('div', { style: 'height: 400px; width: 900px' }, [
            h(Kanban, { groupBy: 'stage', items: [], variant }, () =>
              renderColumns(columns),
            ),
          ]),
      })
    const background = (callback: (color: string) => void) =>
      cy
        .get('[data-slot="kanban-column"]')
        .first()
        .then(($c) => callback(getComputedStyle($c[0]).backgroundColor))

    mountVariant()
    cy.get('[data-slot="kanban-column"]')
      .first()
      .should('have.attr', 'data-variant', 'ghost')
    background((color) => expect(color).to.equal('rgba(0, 0, 0, 0)'))

    mountVariant('subtle')
    cy.get('[data-slot="kanban-column"]')
      .first()
      .should('have.attr', 'data-variant', 'subtle')
      .and('have.class', 'bg-surface-gray-1')
    background((color) => expect(color).not.to.equal('rgba(0, 0, 0, 0)'))
  })

  it('washes only the ghost column a held card is over', () => {
    mountBoard()
    cy.get(card('a')).trigger('pointerdown', {
      pointerType: 'mouse',
      button: 0,
      clientX: 40,
      clientY: 60,
    })
    cy.window().then((win) => {
      const r = document.querySelector(column('Doing'))!.getBoundingClientRect()
      win.dispatchEvent(
        new PointerEvent('pointermove', {
          clientX: r.left + 40,
          clientY: r.top + 120,
        }),
      )
    })
    cy.get(column('Doing')).should('have.attr', 'data-over')
    cy.get(column('Todo')).should('not.have.attr', 'data-over')
    // The wash fades in over 150ms.
    cy.get(column('Doing')).should(($c) =>
      expect(getComputedStyle($c[0], '::before').opacity).to.equal('1'),
    )
    cy.get(column('Todo')).should(($c) =>
      expect(getComputedStyle($c[0], '::before').opacity).to.equal('0'),
    )
    cy.window().then((win) =>
      win.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    )
    cy.get('[data-slot="kanban-drag-preview"]').should('not.exist')
  })
})
