import { defineComponent, h } from 'vue'
import { Button } from '../components/Button'
import NumberCard from './NumberCard.vue'
import './style.css'

function mountCard(
  props: Record<string, any> = {},
  slots?: Record<string, () => unknown>,
) {
  return cy.mount(
    defineComponent({
      setup() {
        return () =>
          h('div', { style: 'width: 260px' }, [
            h(NumberCard, { title: 'Revenue', value: 12300, ...props }, slots),
          ])
      },
    }),
  )
}

const card = () => cy.get('[data-slot="chart-card"]')

describe('NumberCard', () => {
  it('prints the title and the reading', () => {
    mountCard()
    card().should('contain.text', 'Revenue').and('contain.text', '12,300')
  })

  it('wraps the reading in its prefix and suffix', () => {
    mountCard({ value: 1234.5, prefix: '$', suffix: ' MRR' })
    card().should('contain.text', '$1,234.5 MRR')
  })

  it('prints the reading through format', () => {
    mountCard({
      format: (value: number) =>
        new Intl.NumberFormat('en-US', {
          notation: 'compact',
          maximumFractionDigits: 1,
        }).format(value),
    })
    card().should('contain.text', '12.3K')
  })

  it('prints a string reading exactly as given', () => {
    mountCard({ value: 'Not tracked', format: () => 'ignored' })
    card().should('contain.text', 'Not tracked')
  })

  describe('delta', () => {
    it('points a rise up and colors it as good news', () => {
      mountCard({
        delta: 12.5,
        deltaSuffix: '%',
        deltaCaption: 'vs last month',
      })
      card()
        .should('contain.text', '12.5%')
        .and('contain.text', 'vs last month')
      cy.get('.lucide-arrow-up-right').should('exist')
      cy.get('.text-ink-green-7').should('exist')
    })

    it('points a fall down, and drops the sign the arrow carries', () => {
      mountCard({ delta: -8 })
      cy.get('.lucide-arrow-down-left').should('exist')
      card().should('contain.text', '8').and('not.contain.text', '-8')
    })

    it('reads a fall as good news where less is better', () => {
      mountCard({ delta: -8, negativeIsBetter: true })
      cy.get('.lucide-arrow-down-left').should('exist')
      cy.get('[class*="ink-green"]').should('exist')
    })

    it('leaves no arrow on a flat reading', () => {
      mountCard({ delta: 0 })
      cy.get('.lucide-arrow-up-right').should('not.exist')
      cy.get('.lucide-arrow-down-left').should('not.exist')
    })

    it('reads a delta that prints as zero as flat', () => {
      mountCard({ delta: 0.04, deltaSuffix: '%' })
      card().should('contain.text', '0%')
      cy.get('.lucide-arrow-up-right').should('not.exist')
      cy.get('.text-ink-gray-6').should('contain.text', '0%')
      cy.get('.text-ink-green-7').should('not.exist')
    })
  })

  describe('sparkline', () => {
    it('draws an area by default: a line and the band under it', () => {
      mountCard({ sparkline: { data: [1, 5, 3, 8] } })
      cy.get('[data-slot="chart-card"] svg path').should('have.length', 2)
      cy.get('[data-slot="chart-card"] svg path')
        .first()
        .should('not.have.attr', 'd', '')
      cy.get('linearGradient').should('exist')
    })

    it('draws the stroke alone when asked for a line', () => {
      mountCard({ sparkline: { data: [1, 5, 3, 8], type: 'line' } })
      cy.get('[data-slot="chart-card"] svg path')
        .first()
        .should('have.attr', 'd', '')
    })

    it('draws bars instead when asked for', () => {
      mountCard({ sparkline: { data: [1, 5, 3, 8], type: 'bar' } })
      cy.get('[data-slot="chart-card"] svg').should('not.exist')
      cy.get('[data-slot="chart-card"] .rounded-t-1').should('have.length', 4)
    })

    it('keeps the sparkline out of the accessible tree', () => {
      mountCard({ sparkline: { data: [1, 5, 3, 8] } })
      cy.get('[aria-hidden="true"] svg').should('exist')
    })
  })

  describe('progress', () => {
    const bar = () => cy.get('[role="meter"]')
    const fill = () => bar().children().first().children().first()

    it('fills a bar to the reading’s percent', () => {
      mountCard({ progress: { value: 40 } })
      bar().should('have.attr', 'aria-valuenow', '40')
      bar().children().should('have.length', 1)
      fill().should('have.attr', 'style').and('contain', 'width: 40%')
    })

    it('fills in the sparkline’s blue by default', () => {
      mountCard({
        sparkline: { data: [1, 5, 3, 8], type: 'line' },
        progress: { value: 40 },
      })
      cy.get('[data-slot="chart-card"] svg path[fill="none"]').then(($line) => {
        fill().should(
          'have.css',
          'background-color',
          getComputedStyle($line[0]).stroke,
        )
      })
    })

    it('fills in the color the caller named', () => {
      mountCard({ progress: { value: 40, color: 'rgb(245, 158, 11)' } })
      fill().should('have.css', 'background-color', 'rgb(245, 158, 11)')
    })

    it('sits under the change, as a sparkline does', () => {
      mountCard({ delta: 5, progress: { value: 40 } })
      cy.contains('5').then(($delta) => {
        bar().then(($bar) => {
          expect($bar[0].getBoundingClientRect().top).to.be.greaterThan(
            $delta[0].getBoundingClientRect().bottom,
          )
        })
      })
    })

    it('splits past 100 where 100 falls', () => {
      mountCard({ progress: { value: 125 } })
      bar().children().should('have.length', 2)
      bar()
        .children()
        .first()
        .should('have.attr', 'style')
        .and('contain', 'width: 80%')
    })

    it('reads past 100 as its percent', () => {
      mountCard({ progress: { value: 125 } })
      bar()
        .should('have.attr', 'aria-valuetext', '125%')
        .and('have.attr', 'aria-valuemax', '125')
    })

    it('reads its percent as a whole number', () => {
      mountCard({ progress: { value: (621_800 / 750_000) * 100 } })
      bar().should('have.attr', 'aria-valuetext', '83%')
    })

    it('draws nothing for a percent that is not finite', () => {
      mountCard({ progress: { value: NaN } })
      bar().should('not.exist')
      mountCard({ progress: { value: Infinity } })
      bar().should('not.exist')
      mountCard({ progress: { value: -Infinity } })
      bar().should('not.exist')
    })

    it('keeps a tiny reading visible', () => {
      mountCard({ progress: { value: 0.05 } })
      fill().invoke('outerWidth').should('be.gte', 4)
    })

    it('draws nothing for a card with no reading', () => {
      mountCard({ value: null, progress: { value: 40 } })
      bar().should('not.exist')
    })
  })

  describe('card surface', () => {
    it('draws the surface by default', () => {
      mountCard()
      card()
        .should('have.class', 'border')
        .and('have.class', 'bg-surface-elevation-2')
        .and('have.class', 'rounded-4')
        .and('have.class', 'px-4')
    })

    it('renders bare for a card the app draws itself', () => {
      mountCard({ card: false })
      card()
        .should('contain.text', 'Revenue')
        .and('not.have.class', 'border')
        .and('not.have.class', 'bg-surface-elevation-2')
        .and('not.have.class', 'rounded-4')
        .and('not.have.class', 'px-4')
    })

    it('keeps the sparkline anchored and clipped without the surface', () => {
      mountCard({ card: false, sparkline: { data: [1, 5, 3, 8] } })
      card()
        .should('have.class', 'relative')
        .and('have.css', 'overflow-x', 'clip')
      cy.get('[data-slot="chart-card"] svg path').should('have.length', 2)
    })

    // The button is taller than the title row it centres on, and a flat card
    // has no padding above that row.
    it('leaves an action whole without the surface', () => {
      mountCard(
        { card: false, style: 'margin-top: 20px' },
        { actions: () => h(Button, { icon: 'lucide-ellipsis' }) },
      )
      card()
        .find('button')
        .should(($button) => {
          const button = $button[0]
          const { left, top, width } = button.getBoundingClientRect()
          expect(top).to.be.lessThan(
            button.closest('[data-slot="chart-card"]')!.getBoundingClientRect()
              .top,
          )
          const hit = button.ownerDocument.elementFromPoint(
            left + width / 2,
            top + 1,
          )
          expect(button.contains(hit)).to.equal(true)
        })
    })

    it('still shrinks in a parent of limited height without the surface', () => {
      const flat = () =>
        h(NumberCard, {
          title: 'Revenue',
          value: 12_300,
          card: false,
          sparkline: { data: [1, 5, 3, 8] },
        })
      cy.mount(() =>
        h('div', [
          h(
            'div',
            {
              style: 'display: grid; height: 60px; grid-template-rows: 1fr 1fr',
            },
            [flat(), flat()],
          ),
          h(
            'div',
            { style: 'display: flex; height: 100px; flex-direction: column' },
            [flat(), h('div', { style: 'height: 60px; flex: none' })],
          ),
        ]),
      )
      cy.get('[data-slot="chart-card"]').should(($cards) => {
        const heights = [...$cards].map((el) => el.offsetHeight)
        expect(heights).to.deep.equal([30, 30, 40])
      })
    })
  })

  describe('states', () => {
    it('holds the line open with a skeleton while loading', () => {
      mountCard({ loading: true })
      card().should('contain.text', 'Revenue')
      cy.get('.animate-pulse').should('exist')
    })

    it('says so rather than printing a stale reading on error', () => {
      mountCard({ error: 'Query timed out' })
      card()
        .should('contain.text', 'Could not render this chart')
        .and('contain.text', 'Query timed out')
        .and('not.contain.text', '12,300')
    })

    it('says there is no data rather than printing a zero', () => {
      mountCard({ value: null })
      card().should('contain.text', 'No data')
    })

    // The same three slots the plotted charts forward, so a card on a dashboard
    // recovers from a failed query the way the charts beside it do.
    it('puts an app’s retry button beside the error message', () => {
      const retry = cy.spy().as('onRetry')
      mountCard({ error: 'Query timed out' }, {
        error: ({ error }: any) => [
          h('span', `Failed: ${error}`),
          h('button', { id: 'retry', onClick: retry }, 'Retry'),
        ],
      } as any)

      card()
        .should('contain.text', 'Failed: Query timed out')
        .and('not.contain.text', 'Could not render this chart')
      cy.get('#retry').click()
      cy.get('@onRetry').should('have.been.calledOnce')
    })

    it('takes an app’s own placeholder in place of the skeleton', () => {
      mountCard({ loading: true }, { loading: () => h('div', { id: 'own' }) })

      cy.get('#own').should('exist')
      cy.get('.animate-pulse').should('not.exist')
    })

    it('takes an app’s own line in place of “No data”', () => {
      mountCard({ value: null }, { empty: () => h('span', 'Nothing yet') })

      card().should('contain.text', 'Nothing yet').and('not.contain.text', '—')
    })
  })

  describe('title row', () => {
    const titleRow = () => cy.get('[data-slot="chart-header"]')

    it('is left out when there is nothing to put in it', () => {
      mountCard({ title: undefined })
      card().should('contain.text', '12,300')
      titleRow().should('not.exist')
    })

    it('stays for an actions slot alone', () => {
      mountCard(
        { title: undefined },
        { actions: () => h('button', 'Week') },
      )
      titleRow().should('contain.text', 'Week')
    })
  })

  // The card has no plot, so it has no tooltip slot; these are the other two it
  // forwards outside the states.
  describe('slots', () => {
    it('puts an app’s controls beside the title', () => {
      mountCard({}, { actions: () => h('button', 'Week') })
      card().should('contain.text', 'Week').and('contain.text', '12,300')
    })

    it('sets a title suffix beside the title, without moving the number', () => {
      mountCard()
      cy.contains('[data-slot="chart-card"] span', '12,300')
        .then(($value) => $value[0].getBoundingClientRect().top)
        .as('valueTop')

      mountCard({}, {
        'title-suffix': () => h('span', { id: 'lock', style: 'height: 20px' }),
      } as any)

      cy.contains('[data-slot="chart-card"] span', 'Revenue')
        .then(($title) => $title[0].getBoundingClientRect())
        .then((title) => {
          cy.get('#lock').should(($mark) => {
            const mark = $mark[0].getBoundingClientRect()
            expect(mark.left).to.be.closeTo(title.right, 6)
            expect(mark.top + mark.height / 2).to.be.closeTo(
              title.top + title.height / 2,
              0.5,
            )
          })
        })

      cy.contains('[data-slot="chart-card"] span', '12,300').then(($value) => {
        const top = $value[0].getBoundingClientRect().top
        cy.get<number>('@valueTop').should('be.closeTo', top, 0.5)
      })
    })

    // The card's title is smaller than a chart's, so a mark sized in `em` is
    // smaller here than the same mark on a ChartContainer.
    it('renders the title suffix in the title’s font size', () => {
      mountCard({}, {
        'title-suffix': () =>
          h('span', { id: 'lock', style: 'display: block; width: 1em' }),
      } as any)

      cy.get('#lock').should(($mark) => {
        expect($mark[0].getBoundingClientRect().width).to.be.closeTo(13, 0.5)
      })
    })

    it('replaces the delta caption with the app’s own', () => {
      mountCard(
        { delta: 12.5, deltaSuffix: '%', deltaCaption: 'vs last month' },
        {
          caption: ({ caption }: any) => h('button', `${caption} ▾`),
        } as any,
      )

      card()
        .should('contain.text', 'vs last month ▾')
        // The delta itself is the card's, not the slot's.
        .and('contain.text', '12.5%')
    })

    // The row is drawn for the slot alone: a card with no delta and no caption
    // still has somewhere to put a period picker.
    it('opens the caption row for a card with no delta', () => {
      mountCard({}, { caption: () => h('span', 'Rolling 7 days') })
      card().should('contain.text', 'Rolling 7 days')
    })
  })

  describe('color', () => {
    it('prints the reading in the ink the caller named', () => {
      mountCard({ color: 'rgb(255, 0, 0)' })
      cy.contains('12,300').should('have.css', 'color', 'rgb(255, 0, 0)')
    })

    it('leaves the title and the delta alone', () => {
      mountCard({ color: 'rgb(255, 0, 0)', delta: 12.5, deltaSuffix: '%' })
      cy.contains('Revenue').should('not.have.css', 'color', 'rgb(255, 0, 0)')
      cy.contains('12.5%').should('not.have.css', 'color', 'rgb(255, 0, 0)')
    })

    // An em dash is not a reading, so there is nothing for the ink to say.
    it('leaves a card with no reading in its own muted ink', () => {
      mountCard({ value: null, color: 'rgb(255, 0, 0)' })
      cy.contains('—').should('not.have.css', 'color', 'rgb(255, 0, 0)')
    })
  })
})
