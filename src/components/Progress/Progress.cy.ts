import { h } from 'vue'
import Progress from './Progress.vue'

/**
 * WCAG contrast ratio of an element's background against the one behind it,
 * from 1 (invisible) to 21. A canvas resolves the colours, because the browser
 * reports them as `oklch()` or `color()`.
 */
function contrast(el: Element, behind: Element) {
  const canvas = el.ownerDocument.createElement('canvas').getContext('2d')!
  const [front, back] = [[behind, el], [behind]].map((layers) => {
    for (const layer of layers) {
      canvas.fillStyle = getComputedStyle(layer).backgroundColor
      canvas.fillRect(0, 0, 1, 1)
    }
    const [red, green, blue] = [...canvas.getImageData(0, 0, 1, 1).data].map(
      (channel) => {
        const c = channel / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      },
    )
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
  })
  return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05)
}

describe('Progress', () => {
  it('Renders', () => {
    cy.mount(Progress, {
      props: {
        label: 'label',
        value: 20,
      },
    })

    cy.get('span').should('have.text', 'label')

    // a full-width fill slid 80% left leaves 20% of it visible
    cy.get('[role=progressbar] div')
      .should('have.attr', 'style')
      .and('include', 'transform: translateX(-80%)')
  })

  it('exposes the value to assistive tech', () => {
    cy.mount(Progress, { props: { label: 'Uploading', value: 20 } })

    cy.get('[role=progressbar]')
      .should('have.attr', 'aria-valuenow', '20')
      .and('have.attr', 'aria-valuemin', '0')
      .and('have.attr', 'aria-valuemax', '100')
      // the visible label, not a bare "20%", says what the bar measures
      .and('have.attr', 'aria-label', 'Uploading')
      .and('have.attr', 'data-state', 'loading')
  })

  it('gives unlabeled bars a generic accessible name', () => {
    cy.mount(Progress, { props: { value: 40 } })

    cy.get('[role=progressbar]').should('have.attr', 'aria-label', 'Progress')
  })

  it('clamps the fill to the ends of the track', () => {
    for (const [value, offset] of [
      [150, 0],
      [-20, -100],
    ] as const) {
      cy.mount(Progress, { props: { label: 'label', value } })

      cy.get('[role=progressbar] div')
        .should('have.attr', 'style')
        .and('include', `transform: translateX(${offset}%)`)
    }
  })

  it('renders the label without a hint', () => {
    cy.mount(Progress, { props: { label: 'Uploading', value: 20 } })

    cy.contains('span', 'Uploading').should('be.visible')
    cy.contains('20%').should('not.exist')
  })

  it('renders the hint prop without a label', () => {
    cy.mount(Progress, { props: { value: 20, hint: true } })

    cy.contains('span', '20%').should('be.visible')
  })

  it('renders the hint slot without a label or hint prop', () => {
    cy.mount(Progress, {
      props: {
        value: 20,
      },
      slots: {
        hint: () => 'hint 20%',
      },
    })

    cy.get('div').should('contain.text', 'hint 20%')
  })

  it('intervals', () => {
    const intervalCount = 5
    const value = 60

    cy.mount(Progress, {
      props: {
        label: 'label',
        value,
        intervals: intervalCount,
      },
    })

    const filledCount = Math.round((value / 100) * intervalCount)

    // verify number of intervals divs
    // only filled intervals needs gray-10
    cy.get('[role=progressbar] div')
      .should('have.length', intervalCount)
      .each((x, i: number) => {
        const bgclass = `bg-surface-gray-${i < filledCount ? 10 : 3}`
        cy.wrap(x).should('have.class', bgclass)
      })
  })

  // Dialogs and popovers are lighter than the page in dark mode, so a track
  // that shows on the page can still vanish on them.
  for (const token of ['base', 'elevation-1', 'elevation-2']) {
    it(`shows the empty part on surface-${token} in dark mode`, () => {
      cy.mount({
        render: () =>
          h(
            'div',
            {
              id: 'surface',
              'data-theme': 'dark',
              style: `background-color: var(--surface-${token})`,
            },
            (['sm', 'md', 'lg', 'xl'] as const).flatMap((size) => [
              h(Progress, { value: 0, size }),
              h(Progress, { value: 0, size, intervals: 4 }),
            ]),
          ),
      })

      cy.get('[role=progressbar]')
        .should('have.length', 8)
        .each(([bar]: JQuery<HTMLElement>, i: number) => {
          const empty = i % 2 ? [...bar.children] : [bar]
          const surface = bar.closest('#surface')!
          for (const part of empty) {
            expect(contrast(part, surface)).to.be.greaterThan(1.2)
          }
        })
    })
  }

  it('fills no interval at 0 and every interval at 100', () => {
    for (const [value, step] of [
      [0, 3],
      [100, 10],
    ] as const) {
      cy.mount(Progress, { props: { value, intervals: 4 } })

      cy.get(`[role=progressbar] > .bg-surface-gray-${step}`).should(
        'have.length',
        4,
      )
    }
  })

  it('fill transition', () => {
    cy.mount(Progress, {
      props: {
        label: 'label',
        value: 20,
      },
    })

    // the continuous fill animates its transform, easing in and out of each new
    // value instead of running at a constant speed. duration and curve match
    // Radix UI's progress demo.
    cy.get('[role=progressbar] div')
      .should('have.class', 'motion-reduce:transition-none')
      .and('have.css', 'transition-property', 'transform')
      .and('have.css', 'transition-duration', '0.66s')
      .and(
        'have.css',
        'transition-timing-function',
        'cubic-bezier(0.65, 0, 0.35, 1)',
      )
  })

  it('interval bar has no transform transition', () => {
    cy.mount(Progress, {
      props: {
        label: 'label',
        value: 60,
        intervals: 6,
      },
    })

    cy.get('[role=progressbar] div').each((x) => {
      cy.wrap(x).should('not.have.css', 'transition-property', 'transform')
    })
  })

  it('sizes', () => {
    const sizeclasses = {
      sm: 'h-[2px]',
      md: 'h-1',
      lg: 'h-2',
      xl: 'h-3',
    }

    for (const size in sizeclasses) {
      cy.mount(Progress, {
        props: {
          label: 'label',
          value: 20,
          size: size,
        },
      })
      cy.get('[role=progressbar]').should('have.class', sizeclasses[size])
    }
  })
})
