import { h } from 'vue'
import ButtonGroup from './ButtonGroup.vue'
import { Button } from '../Button'
import { Dropdown } from '../Dropdown'
import { DatePicker } from '../DatePicker'

const group = '[data-slot="button-group"]'

const channels = (color: string) => color.match(/[\d.]+/g)!.map(Number)

function mountGroup(variant: string) {
  cy.mount(() =>
    h(ButtonGroup, null, () => [
      h(Button, { variant, label: 'Save', 'data-cy': 'a' }),
      h(Button, {
        variant,
        label: 'Copy',
        tooltip: 'Copy link',
        'data-cy': 'b',
      }),
      h(DatePicker, null, {
        trigger: () => h(Button, { variant, label: 'Date', 'data-cy': 'c' }),
      }),
      h(Dropdown, { options: [{ label: 'Save as draft' }] }, () =>
        h(Button, {
          variant,
          icon: 'lucide-chevron-down',
          'aria-label': 'More save options',
          'data-cy': 'd',
        }),
      ),
    ]),
  )
}

function radii($el: JQuery<HTMLElement>) {
  const s = getComputedStyle($el[0])
  return [
    s.borderStartStartRadius,
    s.borderEndStartRadius,
    s.borderStartEndRadius,
    s.borderEndEndRadius,
  ].map((r) => r !== '0px')
}

describe('<ButtonGroup />', () => {
  it('squares the inner corners and keeps the outer ones', () => {
    mountGroup('subtle')
    cy.get('[data-cy=a]').then(($a) =>
      expect(radii($a)).to.deep.equal([true, true, false, false]),
    )
    cy.get('[data-cy=b]').then(($b) =>
      expect(radii($b)).to.deep.equal([false, false, false, false]),
    )
    // DatePicker wraps its trigger, so the join reaches the button inside.
    cy.get('[data-cy=c]').then(($c) =>
      expect(radii($c)).to.deep.equal([false, false, false, false]),
    )
    cy.get('[data-cy=d]').then(($d) =>
      expect(radii($d)).to.deep.equal([false, false, true, true]),
    )
  })

  it('overlaps the children by 1px', () => {
    mountGroup('outline')
    cy.get('[data-cy=a]').then(($a) => {
      cy.get('[data-cy=b]').then(($b) => {
        const a = $a[0].getBoundingClientRect()
        const b = $b[0].getBoundingClientRect()
        expect(a.right - b.left).to.equal(1)
      })
    })
  })

  for (const [variant, mix] of [
    ['solid', '20%'],
    ['subtle', '8%'],
    ['ghost', '0%'],
  ]) {
    it(`draws a ${mix} seam in the text color on ${variant} buttons`, () => {
      mountGroup(variant)
      cy.get('[data-cy=a]').should('have.css', 'border-left-width', '0px')
      cy.get('[data-cy=b]').then(($b) => {
        const s = getComputedStyle($b[0])
        expect(s.borderLeftWidth).to.equal('1px')
        const probe = document.createElement('div')
        probe.style.color = `color-mix(in srgb, ${s.color} ${mix}, transparent)`
        document.body.appendChild(probe)
        // Compare channels with a tolerance: color-mix rounds differently
        // on the border and on the probe.
        const want = channels(getComputedStyle(probe).color)
        channels(s.borderLeftColor).forEach((c, i) =>
          expect(c).to.be.closeTo(want[i], 0.001),
        )
        probe.remove()
      })
    })
  }

  it('keeps the outline border on outline buttons', () => {
    mountGroup('outline')
    cy.get('[data-cy=a]').then(($a) => {
      cy.get('[data-cy=b]')
        .should('have.css', 'border-left-width', '1px')
        .and(
          'have.css',
          'border-left-color',
          getComputedStyle($a[0]).borderLeftColor,
        )
    })
  })

  it('raises the focused child so its ring draws on top', () => {
    mountGroup('subtle')
    cy.get('[data-cy=b]').focus().should('have.css', 'z-index', '1')
    cy.get('[data-cy=a]').should('have.css', 'z-index', 'auto')
  })

  it('keeps each child a separate tab stop with its own action', () => {
    mountGroup('subtle')
    cy.get('[data-cy=a]').focus()
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused().should('have.attr', 'data-cy', 'b')
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused().should('have.attr', 'data-cy', 'c')
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused()
      .should('have.attr', 'data-cy', 'd')
      .and('have.attr', 'aria-label', 'More save options')
      .type('{enter}')
    cy.contains('[role=menuitem]', 'Save as draft').should('be.visible')
  })

  it('mirrors the join in RTL', () => {
    cy.document().then((doc) => doc.documentElement.setAttribute('dir', 'rtl'))
    mountGroup('subtle')
    cy.get('[data-cy=a]').then(($a) => {
      const s = getComputedStyle($a[0])
      expect(s.borderTopRightRadius).not.to.equal('0px')
      expect(s.borderTopLeftRadius).to.equal('0px')
    })
    cy.get('[data-cy=b]').then(($b) => {
      cy.get('[data-cy=a]').then(($a) => {
        const a = $a[0].getBoundingClientRect()
        const b = $b[0].getBoundingClientRect()
        expect(b.right - a.left).to.equal(1)
      })
    })
    cy.document().then((doc) => doc.documentElement.removeAttribute('dir'))
  })
})
