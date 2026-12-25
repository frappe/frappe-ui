import { h, ref } from 'vue'
import Dropdown from '../../components/Dropdown/Dropdown.vue'
import Button from '../../components/Button/Button.vue'
import {
  List,
  ListCell,
  ListHeaderCell,
  ListHeader,
  ListGroup,
  ListRow,
  ListRows,
  ListSelectionBar,
} from './index'

const items = [{ name: 'a' }, { name: 'b' }, { name: 'c' }]

function rows(rowProps: Record<string, unknown> = {}) {
  return h(
    ListRows,
    { items },
    {
      default: ({ item }: { item: { name: string } }) =>
        h(ListRow, { value: item.name, ...rowProps }, () => [
          h(ListCell, () => 'Lead'),
          h(ListCell, () => `Row ${item.name}`),
          h(ListCell, () => 'Trail'),
        ]),
    },
  )
}

describe('row fill', () => {
  it('rounds the open row on a phone as on desktop', () => {
    for (const width of [375, 1000]) {
      cy.viewport(width, 600)
      cy.mount({
        render: () =>
          h(List, { active: 'a', 'onUpdate:active': () => {} }, () =>
            h(ListRow, { value: 'a' }, () => h(ListCell, () => 'Open')),
          ),
      })
      cy.get('[data-slot=list-row][data-state=active]').should(
        'have.css',
        'border-radius',
        '10px',
      )
    }
  })
})

function mountSelectable(barProps: Record<string, unknown> = {}) {
  const selection = ref<string[]>([])
  cy.mount({
    render: () =>
      h(
        List,
        {
          selectable: true,
          selection: selection.value,
          'onUpdate:selection': (next: string[]) => (selection.value = next),
        },
        () => [
          rows(),
          h(ListSelectionBar, barProps, {
            actions: () => h(Button, { variant: 'ghost' }, () => 'Delete'),
          }),
        ],
      ),
  })
  return selection
}

describe('ListSelectionBar', () => {
  it('shows only while rows are selected, with the count and actions', () => {
    const selection = mountSelectable()
    cy.get('[role=toolbar]').should('not.exist')
    cy.get('[data-slot=list-row]').eq(0).click()
    cy.get('[role=toolbar]')
      .should('be.visible')
      .and('contain', '1 selected')
      .and('contain', 'Delete')
    // The bar floats over the last rows of a short list.
    cy.get('[data-slot=list-row]').eq(1).click({ force: true })
    cy.get('[role=toolbar]').should('contain', '2 selected')
    cy.get('[role=toolbar] button[aria-label="Clear selection"]').click()
    cy.get('[role=toolbar]').should('not.exist')
    cy.then(() => expect(selection.value).to.deep.equal([]))
  })

  it('leaves "Select all" to the header on a phone, unless it cannot reach every row', () => {
    const mount = (total: number) =>
      cy.mount({
        render: () =>
          h(List, { selectable: true, selection: ['a'] }, () => [
            h(ListHeader, () => h(ListHeaderCell, () => 'Name')),
            rows(),
            h(ListSelectionBar, { total }),
          ]),
      })
    cy.viewport(375, 600)
    mount(3)
    cy.contains('[role=toolbar] button', 'Select all 3').should(
      'not.be.visible',
    )
    mount(50)
    cy.contains('[role=toolbar] button', 'Select all 50').should('be.visible')
    cy.viewport(1000, 600)
    mount(3)
    cy.contains('[role=toolbar] button', 'Select all 3').should('be.visible')
  })

  it('offers "Select all" only while fewer than `total` are selected', () => {
    const onSelectAll = cy.spy().as('selectAll')
    const selection = mountSelectable({ total: 3, onSelectAll })
    cy.get('[data-slot=list-row]').eq(0).click()
    cy.contains('[role=toolbar] button', 'Select all 3').click()
    cy.get('@selectAll').should('have.been.calledOnce')
    cy.then(() => (selection.value = ['a', 'b', 'c']))
    cy.get('[role=toolbar]').should('contain', '3 selected')
    cy.contains('[role=toolbar] button', 'Select all').should('not.exist')
  })

  it('has no "Select all" without `total`', () => {
    mountSelectable()
    cy.get('[data-slot=list-row]').eq(0).click()
    cy.contains('[role=toolbar] button', 'Select all').should('not.exist')
  })

  it('clears the selection on Escape', () => {
    const selection = mountSelectable()
    cy.get('[data-slot=list-row]').eq(0).click()
    cy.get('[data-slot=list-row]').eq(2).click({ force: true })
    cy.get('[role=toolbar]').should('exist')
    cy.get('[data-slot=list-row-checkbox]').eq(0).focus().type('{esc}')
    cy.get('[role=toolbar]').should('not.exist')
    cy.then(() => expect(selection.value).to.deep.equal([]))
  })

  it('spans the width with 12px insets on a phone', () => {
    cy.viewport(375, 600)
    mountSelectable()
    cy.get('[data-slot=list-row]').eq(0).click()
    cy.get('[role=toolbar]').should(($bar) => {
      const bar = $bar[0].getBoundingClientRect()
      const list = $bar[0].closest('[data-slot=list]')!.getBoundingClientRect()
      expect(bar.left - list.left).to.be.closeTo(12, 0.5)
      expect(list.right - bar.right).to.be.closeTo(12, 0.5)
    })
  })
})

describe('List gap', () => {
  it('keeps static rows touching by default', () => {
    cy.mount({ render: () => h(List, () => rows()) })
    cy.get('[data-slot=list-row]').eq(1).should('have.css', 'margin-top', '0px')
    cy.get('[data-slot=list-divider]').eq(1).should('have.css', 'top', '0px')
  })

  for (const [kind, rowProps] of [
    ['clickable', { onClick: () => {} }],
    ['hoverable', { hoverable: true }],
  ] as const) {
    it(`puts 2px between ${kind} rows by default, divider centred`, () => {
      cy.mount({ render: () => h(List, () => rows(rowProps)) })
      cy.get('[data-slot=list-row]')
        .eq(0)
        .should('have.css', 'margin-top', '0px')
      cy.get('[data-slot=list-row]')
        .eq(1)
        .should('have.css', 'margin-top', '2px')
      cy.get('[data-slot=list-divider]').eq(1).should('have.css', 'top', '-1px')
    })
  }

  it('puts 2px between selectable rows by default', () => {
    mountSelectable()
    cy.get('[data-slot=list-row]').eq(1).should('have.css', 'margin-top', '2px')
  })

  it('keeps fillable rows flush with gap="none"', () => {
    cy.mount({
      render: () => h(List, { gap: 'none' }, () => rows({ hoverable: true })),
    })
    cy.get('[data-slot=list-row]').eq(1).should('have.css', 'margin-top', '0px')
    cy.get('[data-slot=list-divider]').eq(1).should('have.css', 'top', '0px')
  })

  it('adds no space next to a group label', () => {
    cy.mount({
      render: () =>
        h(List, () => [
          h(ListGroup, { label: 'One' }, () => rows({ hoverable: true })),
          h(ListGroup, { label: 'Two' }, () => rows({ hoverable: true })),
        ]),
    })
    cy.get('[data-slot=list-group]')
      .eq(1)
      .find('[data-slot=list-row]')
      .eq(0)
      .should('have.css', 'margin-top', '0px')
      .then(($row) => {
        const label = $row[0]
          .closest('[data-slot=list-group]')!
          .querySelector('[data-slot=list-group-header]')!
        expect($row[0].getBoundingClientRect().top).to.equal(
          label.getBoundingClientRect().bottom,
        )
      })
  })

  it('steps virtual rows by rowHeight plus the gap', () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({ name: String(i) }))
    cy.mount({
      render: () =>
        h(
          'div',
          { style: 'height: 200px; overflow-y: auto', 'data-testid': 'vp' },
          h(List, { rowHeight: 40 }, () =>
            h(
              ListRows,
              { items: many, virtual: true },
              {
                default: ({ item }: { item: { name: string } }) =>
                  h(ListRow, { value: item.name, hoverable: true }, () =>
                    h(ListCell, () => `Row ${item.name}`),
                  ),
              },
            ),
          ),
        ),
    })
    cy.get('[data-slot=list-row]').eq(1).should('have.css', 'margin-top', '2px')
    cy.get('[data-testid=vp]').should(($vp) => {
      expect($vp[0].scrollHeight).to.equal(1000 * 42 - 2)
    })
    cy.get('[data-testid=vp]').scrollTo(0, 500 * 42)
    cy.get('[data-slot=list-row]')
      .contains('Row 500')
      .closest('[data-slot=list-row]')
      .should(($row) => {
        const vp = $row[0].closest('[data-testid=vp]')!
        expect(
          $row[0].getBoundingClientRect().top - vp.getBoundingClientRect().top,
        ).to.be.closeTo(0, 0.5)
      })
    cy.get('[data-testid=vp]').scrollTo('bottom')
    cy.get('[data-slot=list-row]').last().should('contain', 'Row 999')
  })

  it("does not reach a nested list's rows", () => {
    cy.mount({
      render: () =>
        h(List, { gap: 'none' }, () => [
          h(ListRow, () =>
            h(ListCell, () => h(List, () => rows({ hoverable: true }))),
          ),
        ]),
    })
    cy.get('[data-slot=list] [data-slot=list] [data-slot=list-row]')
      .eq(1)
      .should('have.css', 'margin-top', '2px')
  })
})

describe('ListRows empty slot', () => {
  it('renders #empty only when there are no items', () => {
    const list = ref<{ name: string }[]>([])
    cy.mount({
      render: () =>
        h(List, () =>
          h(
            ListRows,
            { items: list.value },
            {
              default: ({ item }: { item: { name: string } }) =>
                h(ListRow, { value: item.name }, () => item.name),
              empty: () => h('p', { 'data-testid': 'empty' }, 'No leads yet'),
            },
          ),
        ),
    })
    cy.get('[data-testid=empty]').should('contain', 'No leads yet')
    cy.then(() => (list.value = [{ name: 'x' }]))
    cy.get('[data-testid=empty]').should('not.exist')
    cy.get('[data-slot=list-row]').should('have.length', 1)
  })
})

// Keep this above every test that calls `setTouch`: on a machine without a
// mouse, as in CI, turning touch off again leaves hover fills switched off.
describe('ListRow hoverable', () => {
  function mountRows(hoverable: boolean) {
    cy.mount({
      render: () =>
        h(List, () =>
          ['1', '2', '3'].map((id) =>
            h(ListRow, { key: id, hoverable }, () => [
              h(ListCell, () => 'Lead'),
              h(ListCell, () => `Row ${id}`),
              h(ListCell, () => 'Trail'),
            ]),
          ),
        ),
    })
  }

  it('gives a static row the hover fill, inset and divider hiding', () => {
    // Hover fills need a mouse, which CI only pretends to have.
    cy.window().then((win) =>
      expect(win.matchMedia('(hover: hover)').matches, 'has a mouse').to.equal(
        true,
      ),
    )
    // The hover fill starts at `sm`.
    cy.viewport(1024, 600)
    mountRows(true)
    cy.get('[data-slot=list-row]').eq(1).should('match', 'div')
    cy.get('[data-slot=list-row]')
      .eq(1)
      .should('not.have.attr', 'data-interactive')
    cy.get('[data-slot=list-row]').eq(1).should('have.attr', 'data-hoverable')
    cy.get('[data-slot=list-row]')
      .eq(1)
      .should('have.css', 'padding-inline-start', '12px')
    pointer('mouseMoved', '[data-slot=list-row]:eq(1)')
    cy.get('[data-slot=list-row]')
      .eq(1)
      .should('not.have.css', 'background-color', 'rgba(0, 0, 0, 0)')
    cy.get('[data-slot=list-divider]').eq(1).should('have.css', 'opacity', '0')
    cy.get('[data-slot=list-divider]').eq(2).should('have.css', 'opacity', '0')
    pointerAt(0, 0)
  })

  it('leaves a plain static row alone', () => {
    mountRows(false)
    pointer('mouseMoved', '[data-slot=list-row]:eq(1)')
    cy.get('[data-slot=list-row]')
      .eq(1)
      .should('have.css', 'background-color', 'rgba(0, 0, 0, 0)')
    cy.get('[data-slot=list-divider]').eq(1).should('have.css', 'opacity', '1')
    pointerAt(0, 0)
  })
})

describe('ListCell reveal="hover"', () => {
  function mountReveal() {
    cy.mount({
      render: () =>
        h(List, () =>
          ['1', '2'].map((id) =>
            h(ListRow, { key: id, hoverable: true }, () => [
              h(ListCell, () => 'Lead'),
              h(ListCell, () =>
                h('button', {
                  class: 'absolute inset-0',
                  'aria-label': `Open ${id}`,
                }),
              ),
              h(
                ListCell,
                { reveal: 'hover', 'data-testid': `reveal-${id}` },
                () =>
                  h(
                    Dropdown,
                    { options: [{ label: 'Delete', onClick: () => {} }] },
                    () =>
                      h(Button, {
                        class: 'relative',
                        label: `More ${id}`,
                        icon: 'lucide-ellipsis',
                      }),
                  ),
              ),
            ]),
          ),
        ),
    })
  }

  it('hides the cell but keeps its space', () => {
    mountReveal()
    cy.get('[data-testid=reveal-1]')
      .should('have.css', 'opacity', '0')
      .and(($cell) =>
        expect($cell[0].getBoundingClientRect().width).to.be.greaterThan(0),
      )
  })

  it('shows it while the row is hovered', () => {
    mountReveal()
    pointer('mouseMoved', '[data-slot=list-row]:first')
    cy.get('[data-testid=reveal-1]').should('have.css', 'opacity', '1')
    cy.get('[data-testid=reveal-2]').should('have.css', 'opacity', '0')
    pointerAt(0, 0)
  })

  it('shows it while keyboard focus is inside the row', () => {
    mountReveal()
    cy.get('button[aria-label="Open 2"]').focus()
    cy.get('[data-testid=reveal-2]').should('have.css', 'opacity', '1')
    cy.get('[data-testid=reveal-1]').should('have.css', 'opacity', '0')
  })

  it('stays shown while its menu is open', () => {
    mountReveal()
    cy.get('button[aria-label="More 1"]').click()
    cy.get('[role=menu]').should('be.visible')
    pointerAt(0, 0)
    cy.get('[data-testid=reveal-1]').should('have.css', 'opacity', '1')
  })

  it('is always shown on a touch screen', () => {
    setTouch(true)
    mountReveal()
    cy.get('[data-testid=reveal-1]').should('have.css', 'opacity', '1')
    setTouch(false)
  })
})

describe('ListGroup collapsible', () => {
  function mountGroup() {
    const open = ref(true)
    cy.mount({
      render: () =>
        h(List, () =>
          h(
            ListGroup,
            {
              label: 'Open',
              collapsible: true,
              sticky: true,
              open: open.value,
              'onUpdate:open': (next: boolean) => (open.value = next),
            },
            () => rows(),
          ),
        ),
    })
    return open
  }

  it('shows a chevron and the row count, and starts open', () => {
    mountGroup()
    cy.get('[data-slot=list-group-header] button')
      .should('have.attr', 'aria-expanded', 'true')
      .and('contain', 'Open')
    cy.get('[data-slot=list-group-count]').should('have.text', '3')
    cy.get('[data-slot=list-group-chevron]').should('have.class', 'rotate-90')
    cy.get('[data-slot=list-group-header]').should('have.class', 'sticky')
  })

  it('collapses and expands from the keyboard', () => {
    const open = mountGroup()
    cy.get('[data-slot=list-group-header] button').focus().type('{enter}')
    cy.get('[data-slot=list-group-header] button').should(
      'have.attr',
      'aria-expanded',
      'false',
    )
    cy.then(() => expect(open.value).to.equal(false))
    cy.get('[data-slot=list-group-rows]').should('have.attr', 'inert')
    cy.get('[data-slot=list-group-rows]').should(($rows) =>
      expect($rows[0].getBoundingClientRect().height).to.equal(0),
    )
    cy.get('[data-slot=list-group-chevron]').should(
      'not.have.class',
      'rotate-90',
    )
    // The count stays while the rows are hidden.
    cy.get('[data-slot=list-group-count]').should('have.text', '3')
    cy.get('[data-slot=list-group-header] button').type(' ')
    cy.get('[data-slot=list-group-header] button').should(
      'have.attr',
      'aria-expanded',
      'true',
    )
    cy.get('[data-slot=list-group-rows]').should('not.have.attr', 'inert')
    cy.get('[data-slot=list-group-rows]').should(($rows) =>
      expect($rows[0].getBoundingClientRect().height).to.be.greaterThan(0),
    )
  })

  it('counts rows passed as plain ListRow children', () => {
    cy.mount({
      render: () =>
        h(List, () =>
          h(ListGroup, { label: 'Static', collapsible: true }, () =>
            ['1', '2'].map((id) => h(ListRow, { key: id }, () => id)),
          ),
        ),
    })
    cy.get('[data-slot=list-group-count]').should('have.text', '2')
  })

  it('has no toggle without `collapsible`', () => {
    cy.mount({
      render: () =>
        h(List, () => h(ListGroup, { label: 'Plain' }, () => rows())),
    })
    cy.get('[data-slot=list-group-header] button').should('not.exist')
    cy.get('[data-slot=list-group-count]').should('not.exist')
  })
})

describe('select all in a grouped list', () => {
  it('covers every group, folded ones too, and drops a removed group', () => {
    const selection = ref<string[]>([])
    const groups = ref([
      { label: 'One', open: true, items: [{ name: 'a' }, { name: 'b' }] },
      { label: 'Two', open: true, items: [{ name: 'c' }] },
      { label: 'Three', open: false, items: [{ name: 'd' }] },
    ])
    cy.mount({
      render: () =>
        h(
          List,
          {
            columns: ['1fr'],
            selectable: true,
            selection: selection.value,
            'onUpdate:selection': (value: string[]) =>
              (selection.value = value),
          },
          () => [
            h(ListHeader, () => h(ListHeaderCell, () => 'Name')),
            groups.value.map((group) =>
              h(
                ListGroup,
                {
                  key: group.label,
                  label: group.label,
                  collapsible: true,
                  open: group.open,
                },
                () =>
                  h(
                    ListRows,
                    { items: group.items },
                    {
                      default: ({ item }: { item: { name: string } }) =>
                        h(ListRow, { value: item.name }, () =>
                          h(ListCell, () => item.name),
                        ),
                    },
                  ),
              ),
            ),
          ],
        ),
    })
    const all = () => cy.get('[data-slot=list-header] input[type=checkbox]')

    all().click({ force: true })
    cy.wrap(selection).its('value').should('deep.equal', ['a', 'b', 'c', 'd'])
    all().should('be.checked')
    all().click({ force: true })
    cy.wrap(selection).its('value').should('deep.equal', [])

    cy.then(() => groups.value.pop())
    cy.contains('Three').should('not.exist')
    all().click({ force: true })
    cy.wrap(selection).its('value').should('deep.equal', ['a', 'b', 'c'])
    all().should('be.checked')
  })
})

describe('List selectable="long-press"', () => {
  afterEach(() => setTouch(false))

  // Three clickable rows (buttons) and a fourth static row holding its own
  // button, under a header, with the selection bar.
  function mountLongPress(selectable: boolean | 'long-press' = 'long-press') {
    const selection = ref<string[]>([])
    const opened: string[] = []
    cy.mount({
      render: () =>
        h(
          List,
          {
            selectable,
            selection: selection.value,
            'onUpdate:selection': (next: string[]) => (selection.value = next),
          },
          () => [
            h(
              ListRows,
              { items },
              {
                default: ({ item }: { item: { name: string } }) =>
                  h(
                    ListRow,
                    {
                      value: item.name,
                      onClick: () => opened.push(item.name),
                    },
                    () => [
                      h(ListCell, () => 'Lead'),
                      h(ListCell, () => `Row ${item.name}`),
                      h(ListCell, () => 'Trail'),
                    ],
                  ),
              },
            ),
            h(ListRow, { value: 'd' }, () => [
              h(ListCell, () => 'Lead'),
              h(ListCell, () =>
                h('button', { 'data-testid': 'inner' }, 'Inner'),
              ),
              h(ListCell, () => 'Trail'),
            ]),
            h(ListSelectionBar),
          ],
        ),
    })
    return { selection, opened }
  }

  const row = (name: string) =>
    `[data-slot=list-row]:has([data-slot=list-cell]:contains("Row ${name}"))`

  function checkboxesShown(shown: boolean) {
    cy.get('[data-slot=list-row-checkbox]')
      .first()
      .should('have.css', 'visibility', shown ? 'visible' : 'hidden')
  }

  it('hides the checkboxes on a touch screen until a row is held', () => {
    setTouch(true)
    mountLongPress()
    checkboxesShown(false)
    cy.get('[data-slot=list-row]')
      .first()
      .should('have.css', 'padding-inline-start', '12px')
  })

  it('selects a held row, shows the checkboxes, and the release does nothing more', () => {
    setTouch(true)
    const { selection, opened } = mountLongPress()
    touchHold(row('b'))
    cy.get(row('b')).should('have.attr', 'data-selected')
    checkboxesShown(true)
    cy.get('[role=toolbar]').should('contain', '1 selected')
    cy.then(() => {
      expect(selection.value).to.deep.equal(['b'])
      expect(opened).to.deep.equal([])
    })
  })

  it('fills a selected row on a touch screen only', () => {
    setTouch(true)
    mountLongPress()
    touchHold(row('b'))
    const held = `${row('b')}[data-selected]`
    cy.get(held).should(($row) => {
      const probe = document.createElement('i')
      probe.style.backgroundColor = 'var(--surface-gray-1)'
      $row[0].append(probe)
      const expected = getComputedStyle(probe).backgroundColor
      probe.remove()
      expect(getComputedStyle($row[0]).backgroundColor).to.equal(expected)
    })
    setTouch(false)
    cy.get(held).should('have.css', 'background-color', 'rgba(0, 0, 0, 0)')
  })

  it('shows the press on the row while the touch is down', () => {
    setTouch(true)
    mountLongPress()
    touch('touchStart', row('a'))
    cy.get(row('a')).should('have.attr', 'data-pressed')
    cy.get(row('a')).should(($row) => {
      expect(getComputedStyle($row[0]).transform).to.equal(
        'matrix(0.98, 0, 0, 0.98, 0, 0)',
      )
    })
    touch('touchEnd', row('a'))
    cy.get(row('a')).should('not.have.attr', 'data-pressed')
  })

  it('opens on tap before selecting, toggles on tap while selecting', () => {
    setTouch(true)
    const { selection, opened } = mountLongPress()
    touchTap(row('a'))
    cy.then(() => {
      expect(opened).to.deep.equal(['a'])
      expect(selection.value).to.deep.equal([])
    })
    touchHold(row('b'))
    touchTap(row('a'))
    cy.then(() => {
      expect(opened).to.deep.equal(['a'])
      expect(selection.value).to.have.members(['a', 'b'])
    })
  })

  it('ends selecting when the last row is unticked', () => {
    setTouch(true)
    const { selection } = mountLongPress()
    touchHold(row('b'))
    checkboxesShown(true)
    touchTap(row('b'))
    cy.then(() => expect(selection.value).to.deep.equal([]))
    checkboxesShown(false)
    cy.get('[data-slot=list]').should('not.have.attr', 'data-selecting')
  })

  it('cancels the hold when the touch moves more than 10px', () => {
    setTouch(true)
    const { selection } = mountLongPress()
    touch('touchStart', row('b'))
    touch('touchMove', row('b'), 20)
    cy.wait(600)
    touch('touchEnd', row('b'), 20)
    cy.then(() => expect(selection.value).to.deep.equal([]))
    checkboxesShown(false)
  })

  it('does not select when the hold starts on a control inside the row', () => {
    setTouch(true)
    const { selection } = mountLongPress()
    touchHold('[data-testid=inner]')
    cy.then(() => expect(selection.value).to.deep.equal([]))
    cy.get(row('d') + ', [data-slot=list-row]:has([data-testid=inner])').should(
      'not.have.attr',
      'data-pressed',
    )
  })

  it('keeps the row box when selecting starts: only the checkbox column moves', () => {
    setTouch(true)
    mountLongPress()
    let before: DOMRect
    cy.get(row('c')).then(($row) => {
      before = $row[0].getBoundingClientRect()
    })
    touchHold(row('b'))
    cy.wait(250)
    cy.get(row('c')).should(($row) => {
      const after = $row[0].getBoundingClientRect()
      expect(after.left).to.equal(before.left)
      expect(after.width).to.equal(before.width)
      expect(after.height).to.equal(before.height)
      expect(getComputedStyle($row[0]).paddingInlineStart).to.equal('44px')
    })
  })

  it('shows the checkboxes at once with a mouse', () => {
    mountLongPress()
    checkboxesShown(true)
    cy.get('[data-slot=list-row]')
      .first()
      .should('have.css', 'padding-inline-start', '44px')
  })

  it('leaves selectable={true} as it was on a touch screen', () => {
    setTouch(true)
    const { selection, opened } = mountLongPress(true)
    checkboxesShown(true)
    cy.get('[data-slot=list]').should('not.have.attr', 'data-select-mode')
    touchTap(row('a'))
    cy.then(() => {
      expect(selection.value).to.deep.equal(['a'])
      expect(opened).to.deep.equal([])
    })
  })
})

// `trigger('mouseover')` does not apply CSS `:hover`, so these helpers move
// the real pointer through the Chrome DevTools Protocol (as Checkbox.cy.ts).
type MouseEventType = 'mouseMoved'

function pointer(type: MouseEventType, selector: string) {
  cy.get(selector).then(($el) => {
    const frame = window.top!.document.querySelector('iframe.aut-iframe')!
    const frameRect = frame.getBoundingClientRect()
    const scale = frameRect.width / frame.clientWidth
    const rect = $el[0].getBoundingClientRect()
    return dispatchPointer(
      frameRect.left + (rect.left + rect.width / 4) * scale,
      frameRect.top + (rect.top + rect.height / 2) * scale,
    )
  })
}

function pointerAt(x: number, y: number) {
  cy.then(() => dispatchPointer(x, y))
}

function dispatchPointer(x: number, y: number) {
  return Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchMouseEvent',
    params: { type: 'mouseMoved', x, y, button: 'none', clickCount: 0 },
  })
}

// Touch emulation makes `(hover: none)` match.
function setTouch(enabled: boolean) {
  cy.then(() =>
    Cypress.automation('remote:debugger:protocol', {
      command: 'Emulation.setTouchEmulationEnabled',
      params: enabled ? { enabled, maxTouchPoints: 1 } : { enabled },
    }),
  )
}

type TouchType = 'touchStart' | 'touchMove' | 'touchEnd'

// A real touch through the DevTools Protocol, in the top window's
// coordinates, `dx` px right of the element's centre.
function touch(type: TouchType, selector: string, dx = 0) {
  cy.get(selector).then(($el) => {
    const frame = window.top!.document.querySelector('iframe.aut-iframe')!
    const frameRect = frame.getBoundingClientRect()
    const scale = frameRect.width / frame.clientWidth
    const rect = $el[0].getBoundingClientRect()
    const x = frameRect.left + (rect.left + rect.width / 2 + dx) * scale
    const y = frameRect.top + (rect.top + rect.height / 2) * scale
    return Cypress.automation('remote:debugger:protocol', {
      command: 'Input.dispatchTouchEvent',
      params: { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] },
    })
  })
}

function touchHold(selector: string) {
  touch('touchStart', selector)
  cy.wait(550)
  touch('touchEnd', selector)
}

function touchTap(selector: string) {
  touch('touchStart', selector)
  touch('touchEnd', selector)
}
