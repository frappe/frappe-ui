import { h, ref } from 'vue'
import ScrollArea from '../../components/ScrollArea/ScrollArea.vue'
import { List, ListCell, ListRow, ListRows } from './index'

// ScrollArea sets its viewport's overflow after mount, so the lookup matches
// the viewport by its slot (#1132).
for (const preloaded of [true, false]) {
  it(`windows ${preloaded ? 'preloaded' : 'later'} rows in ScrollArea`, () => {
    const data = Array.from({ length: 500 }, (_, i) => ({
      id: String(i + 1),
    }))
    const items = ref(preloaded ? data : [])
    cy.mount({
      render: () =>
        h(ScrollArea, { style: 'height: 200px', orientation: 'both' }, () =>
          h(List, { rowHeight: 40, columns: ['minmax(0,1fr)'] }, () =>
            h(
              ListRows,
              { items: items.value, virtual: true },
              {
                default: ({
                  item,
                  value,
                }: {
                  item: { id: string }
                  value: string
                }) =>
                  h(ListRow, { value }, () =>
                    h(ListCell, () => `Row ${item.id}`),
                  ),
              },
            ),
          ),
        ),
    })
    if (!preloaded) {
      cy.then(() => {
        items.value = data
      })
    }
    cy.contains('[data-slot=list-row]', /^Row 1$/).should('be.visible')
    cy.get('[data-slot=list-row]').should('have.length.lessThan', 50)
    cy.get('[data-slot=scroll-area-viewport]').scrollTo('bottom')
    cy.contains('[data-slot=list-row]', 'Row 500').should('be.visible')
    cy.contains('[data-slot=list-row]', /^Row 1$/).should('not.exist')
  })
}
