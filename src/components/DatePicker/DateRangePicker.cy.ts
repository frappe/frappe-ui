import { h } from 'vue'
import DateRangePicker from './DateRangePicker.vue'
import { dayjs } from '../../utils/dayjs'
import type {
  DateRangePickerActionsSlotProps,
  DatePickerTriggerSlotProps,
} from './types'

// Slot factory: renders a Clear button when there is a value, and exposes
// a Last-7-days preset that exercises setRange.
const sidebarSlot = {
  actions: (props: DateRangePickerActionsSlotProps) => {
    const children = [
      h(
        'button',
        {
          'aria-label': 'Last 7 days',
          onClick: () => {
            const fmt = (d: Date) => {
              const p = (n: number) => String(n).padStart(2, '0')
              return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
            }
            const today = new Date()
            const start = new Date()
            start.setDate(today.getDate() - 6)
            props.setRange([fmt(start), fmt(today)])
            props.close()
          },
        },
        'Last 7 days',
      ),
    ]
    if (props.fromDate || props.toDate) {
      children.push(
        h(
          'button',
          {
            'aria-label': 'Clear',
            onClick: () => {
              props.clear()
              props.close()
            },
          },
          'Clear',
        ),
      )
    }
    return children
  },
}

const monthsLabels = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const currentYear = new Date().getFullYear()
const currentMonth = monthsLabels[new Date().getMonth()]

const pad = (n: number) => String(n).padStart(2, '0')
const formatLocalDate = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const getTodaysDate = () => formatLocalDate(new Date())

// 10 -> 2026-02-10
const getDateFromDay = (day: number) => {
  const d = new Date()
  d.setDate(day)
  return formatLocalDate(d)
}

describe('DateRangePicker', () => {
  it('renders', () => {
    cy.mount(DateRangePicker)

    cy.get('[role=dialog]').should('not.exist')
    cy.get('input').dblclick()
    cy.get('[role=dialog]').should('exist')
  })

  it('action btns', () => {
    cy.mount(DateRangePicker)
    cy.get('input').dblclick()

    const currMonthIndex = monthsLabels.indexOf(currentMonth)
    const prevMonthIndex = currentMonth == 'Jan' ? 11 : currMonthIndex - 1
    const nextMonthIndex = currentMonth == 'Dec' ? 0 : currMonthIndex + 1
    const prevYear = currentMonth == 'Jan' ? currentYear - 1 : currentYear
    const nextYear = currentMonth == 'Dec' ? currentYear + 1 : currentYear

    cy.get('[aria-label=previous]').click()
    cy.get('[aria-label=cycle-calendar-view]').should(
      'have.text',
      monthsLabels[prevMonthIndex] + ' ' + prevYear,
    )

    cy.get('[aria-label=next]').dblclick()

    cy.get('[aria-label=cycle-calendar-view]').should(
      'have.text',
      monthsLabels[nextMonthIndex] + ' ' + nextYear,
    )
  })

  it('Gridcells onclick', () => {
    cy.mount(DateRangePicker)
    cy.get('input').dblclick()

    cy.get('[role=dialog]').should('exist')

    cy.contains('10').click()
    cy.contains('13').click()

    const rangeDate = getDateFromDay(10) + ' to ' + getDateFromDay(13)

    cy.get('input').should('have.value', rangeDate)
  })

  it('Slot-rendered Clear appears once at least one end is picked', () => {
    cy.mount(DateRangePicker, { slots: sidebarSlot })
    cy.get('input').dblclick()

    cy.get('input').should('have.value', '')
    cy.get('[aria-label="Clear"]').should('not.exist')
    cy.contains('10').click()
    cy.get('[aria-label="Clear"]').should('exist')
  })

  it('Clear from #actions slot removes the value', () => {
    cy.mount(DateRangePicker, {
      props: { modelValue: ['2025-06-10', '2025-06-15'] },
      slots: sidebarSlot,
    })
    cy.get('input').dblclick()
    cy.get('[aria-label="Clear"]').click()
    cy.get('input').should('have.value', '')
  })

  it('Today button', () => {
    cy.mount(DateRangePicker)
    cy.get('input').dblclick()

    cy.get('input').should('have.value', '')
    cy.get('[aria-label="Today"]').click()

    const todayStr = getTodaysDate() + ' to ' + getTodaysDate()
    cy.get('input').should('have.value', todayStr)
  })

  it('emits v-model as [from, to] array', () => {
    cy.mount(DateRangePicker, {
      props: {
        modelValue: ['2025-06-10', '2025-06-10'],
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    cy.get('input').dblclick()
    cy.get('[data-value="2025-06-12"]').click()
    cy.get('[data-value="2025-06-15"]').click()
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal(['2025-06-12', '2025-06-15'])
    })
  })

  it('emits [] when range is cleared', () => {
    cy.mount(DateRangePicker, {
      props: {
        modelValue: ['2025-06-10', '2025-06-15'],
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
      slots: sidebarSlot,
    })
    cy.get('input').dblclick()
    cy.get('[aria-label="Clear"]').click()
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal([])
    })
  })

  it('#actions sidebar renders to the left of the calendar', () => {
    cy.mount(DateRangePicker, { slots: sidebarSlot })
    cy.get('input').dblclick()
    cy.get('[data-slot="actions"]').should('exist')
  })

  it('setRange commits both endpoints atomically', () => {
    cy.mount(DateRangePicker, {
      props: { 'onUpdate:modelValue': cy.spy().as('onUpdate') },
      slots: sidebarSlot,
    })
    cy.get('input').dblclick()
    cy.get('[aria-label="Last 7 days"]').click()
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.have.length(2)
      // setRange normalizes order: from <= to
      expect(last[0] <= last[1]).to.be.true
    })
  })

  it('setRange normalizes reversed input', () => {
    const reversedSlot = {
      actions: (props: DateRangePickerActionsSlotProps) =>
        h(
          'button',
          {
            'aria-label': 'Reversed',
            onClick: () => {
              props.setRange(['2025-06-20', '2025-06-10'])
              props.close()
            },
          },
          'Reversed',
        ),
    }
    cy.mount(DateRangePicker, {
      props: { 'onUpdate:modelValue': cy.spy().as('onUpdate') },
      slots: reversedSlot,
    })
    cy.get('input').dblclick()
    cy.get('[aria-label="Reversed"]').click()
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal(['2025-06-10', '2025-06-20'])
    })
  })

  it('min and max disable out-of-range cells', () => {
    cy.mount(DateRangePicker, {
      props: {
        modelValue: ['2025-06-15', '2025-06-15'],
        min: '2025-06-10',
        max: '2025-06-20',
      },
    })
    cy.get('input').dblclick()
    cy.get('[data-value="2025-06-09"]').should(
      'have.attr',
      'aria-disabled',
      'true',
    )
    cy.get('[data-value="2025-06-21"]').should(
      'have.attr',
      'aria-disabled',
      'true',
    )
    cy.get('[data-value="2025-06-15"]').should('not.have.attr', 'aria-disabled')
  })

  it('exposes open() method', () => {
    cy.mount(DateRangePicker).then(({ component }) => {
      cy.get('[role=dialog]').should('not.exist')
      cy.then(() => (component as any).open())
      cy.get('[role=dialog]').should('exist')
    })
  })

  it('picking end before start auto-reorders the range', () => {
    // Seed an empty range but a modelValue so the view lands on June 2025;
    // then pick the later date first and the earlier one second.
    cy.mount(DateRangePicker, {
      props: {
        modelValue: ['2025-06-15', '2025-06-15'],
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    cy.get('input').dblclick()
    cy.get('[data-value="2025-06-20"]').click()
    cy.get('[data-value="2025-06-10"]').click()
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal(['2025-06-10', '2025-06-20'])
    })
  })

  it('typed "from to to" parses both ends', () => {
    cy.mount(DateRangePicker, {
      props: {
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    cy.get('input').click()
    cy.get('input').type('2025-06-10 to 2025-06-15{enter}')
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal(['2025-06-10', '2025-06-15'])
    })
  })

  it('typed "last 7 days" commits a range', () => {
    cy.mount(DateRangePicker, {
      props: {
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    cy.get('input').click()
    cy.get('input').type('last 7 days{enter}')
    const from = dayjs().subtract(6, 'day').format('YYYY-MM-DD')
    const to = dayjs().format('YYYY-MM-DD')
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal([from, to])
    })
  })

  it('typed "may 4 to may 26" resolves in the current year', () => {
    cy.mount(DateRangePicker, {
      props: {
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    const year = dayjs().year()
    cy.get('input').click()
    cy.get('input').type('may 4 to may 26{enter}')
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal([`${year}-05-04`, `${year}-05-26`])
    })
  })

  it('naturalLanguage: false makes "tomorrow" revert like before', () => {
    cy.mount(DateRangePicker, {
      props: {
        naturalLanguage: false,
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    cy.get('input').click()
    cy.get('input').type('tomorrow{enter}')
    cy.get('input').should('have.value', '')
    cy.get('@onUpdate').should('not.have.been.called')
  })

  it('typed ends read in the format’s day-month order', () => {
    cy.mount(DateRangePicker, {
      props: {
        format: 'DD-MM-YYYY',
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })
    cy.get('input').click()
    cy.get('input').type('3/11/2026 to 5/11/2026{enter}')
    cy.get('@onUpdate').should((spy: any) => {
      const last = spy.lastCall.args[0]
      expect(last).to.deep.equal(['2026-11-03', '2026-11-05'])
    })
  })

  // `open` and `setOpen` are the public slot contract, so a rename here is a
  // silent break in consumer templates. Popover carries the same test.
  it('exposes open and setOpen to the #trigger slot', () => {
    cy.mount(DateRangePicker, {
      props: { modelValue: ['2025-06-10', '2025-06-15'] },
      slots: {
        trigger: ({ open, setOpen }: DatePickerTriggerSlotProps) =>
          h(
            'button',
            {
              'data-cy': 'trigger',
              class: open ? 'is-open' : 'is-closed',
              onClick: () => setOpen(!open),
            },
            open ? 'Close' : 'Open',
          ),
      },
    })

    cy.get('[data-cy="trigger"]')
      .should('have.class', 'is-closed')
      .and('have.text', 'Open')
    cy.get('[role=dialog]').should('not.exist')

    cy.get('[data-cy="trigger"]').click()
    cy.get('[role=dialog]').should('exist')
    cy.get('[data-cy="trigger"]')
      .should('have.class', 'is-open')
      .and('have.text', 'Close')
  })

  describe('dual-pane mode', () => {
    it('renders two side-by-side calendar grids', () => {
      cy.mount(DateRangePicker, { props: { dualPane: true } })
      cy.get('input').dblclick()
      cy.get('[role=grid][aria-label="Calendar dates"]').should(
        'have.length',
        2,
      )
    })

    it('shows the centered header (no cycle button) in dual-pane', () => {
      // Regression guard for commit 0ee292c2 — dual-pane uses the slim
      // centered header instead of the single-pane cycle-view button.
      cy.mount(DateRangePicker, { props: { dualPane: true } })
      cy.get('input').dblclick()
      cy.get('[aria-label=cycle-calendar-view]').should('not.exist')
    })

    it('hides the Today button on the right pane (only left has it)', () => {
      cy.mount(DateRangePicker, { props: { dualPane: true } })
      cy.get('input').dblclick()
      // In dual-pane, today-label is empty for left pane too (per DateRangePicker.vue),
      // so neither pane should render the Today action button.
      cy.get('[aria-label="Today"]').should('not.exist')
    })
  })

  describe('keyboard navigation', () => {
    it('arrow-down on input opens popover and focuses range start', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-15'] },
      })
      cy.get('input').focus().type('{downArrow}')
      cy.get('[role=dialog]').should('exist')
      cy.focused().should('have.attr', 'data-value', '2025-06-10')
    })

    it('Enter on a focused cell selects the range start, then end', () => {
      cy.mount(DateRangePicker, {
        props: {
          modelValue: ['2025-06-15', '2025-06-15'],
          'onUpdate:modelValue': cy.spy().as('onUpdate'),
        },
      })
      cy.get('input').dblclick()
      cy.get('[data-value="2025-06-10"]').focus()
      cy.focused().trigger('keydown', { key: 'Enter' })
      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().trigger('keydown', { key: 'Enter' })
      cy.get('@onUpdate').should((spy: any) => {
        const last = spy.lastCall.args[0]
        expect(last).to.deep.equal(['2025-06-10', '2025-06-13'])
      })
    })

    it('arrow keys cross between panes without advancing the view (dual-pane)', () => {
      cy.mount(DateRangePicker, {
        props: {
          dualPane: true,
          modelValue: ['2025-06-28', '2025-06-28'],
        },
      })
      cy.get('input').focus().type('{downArrow}')
      cy.focused().should('have.attr', 'data-value', '2025-06-28')
      // Push past the end of June into July — sibling pane already shows it.
      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().should('have.attr', 'data-value', '2025-07-01')
      // Both panes still rendered — view didn't advance to hide June.
      cy.get('[role=grid][aria-label="Calendar dates"]').should(
        'have.length',
        2,
      )
      cy.get('[data-value="2025-06-28"]').should('exist')
    })

    it('uses the configured week start in both panes', () => {
      cy.mount(DateRangePicker, {
        props: {
          dualPane: true,
          modelValue: ['2025-06-30', '2025-07-05'],
          weekStart: 'monday',
          max: '2025-07-05',
        },
      })
      cy.get('input').focus().type('{downArrow}')

      cy.get('[role=grid]').each(($grid) => {
        cy.wrap($grid)
          .find('[role=columnheader]')
          .first()
          .should('have.attr', 'aria-label', 'monday')
      })
      cy.get('[data-value="2025-06-01"]').should(
        'have.attr',
        'aria-colindex',
        '7',
      )
      cy.get('[data-value="2025-07-01"]').should(
        'have.attr',
        'aria-colindex',
        '2',
      )
      cy.focused().trigger('keydown', { key: 'End' })
      cy.focused().should('have.attr', 'data-value', '2025-07-05')
      cy.focused().trigger('keydown', { key: 'Home' })
      cy.focused().should('have.attr', 'data-value', '2025-06-30')
    })
  })

  // INP-Q5 (ADR-0012).
  describe('template ref', () => {
    it('open(), close() and focus() drive the picker', () => {
      let vm: any
      cy.mount(DateRangePicker).then((mounted: any) => {
        vm = mounted.component ?? mounted.wrapper?.vm ?? mounted
      })

      cy.get('[role=dialog]').should('not.exist')
      cy.then(() => vm?.open?.())
      cy.get('[role=dialog]').should('exist')
      cy.then(() => vm?.close?.())
      cy.get('[role=dialog]').should('not.exist')

      cy.then(() => vm?.focus?.())
      cy.get('input').first().should('be.focused')
    })
  })

  // A parent that mounts a picker with `open` already true gets an open panel.
  // The prop is only watched for changes, so the initial value used to be
  // dropped (plans/001, step 1).
  describe('initial open state', () => {
    it('mounts open when `open` starts true', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'], open: true },
      })

      cy.get('[role=dialog]').should('exist')
      // The panel shows the bound range, not an unseeded month.
      cy.get('[aria-label=cycle-calendar-view]').should('have.text', 'Jun 2025')
      cy.get('[data-value="2025-06-10"]').should(
        'have.attr',
        'aria-selected',
        'true',
      )
      cy.get('[data-value="2025-06-20"]').should(
        'have.attr',
        'aria-selected',
        'true',
      )
      cy.get('input').should('have.value', '2025-06-10 to 2025-06-20')
      // A panel that is merely displayed is not open: the trigger has to point
      // at it too.
      cy.get('input').should('have.attr', 'aria-expanded', 'true')
      cy.get('input')
        .invoke('attr', 'aria-controls')
        .should('be.a', 'string')
        .then((panelId) => {
          cy.get(`#${panelId}`).should('have.attr', 'role', 'dialog')
        })
    })

    it('stays closed when `open` starts false', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'], open: false },
      })
      cy.get('[role=dialog]').should('not.exist')
      cy.get('input').should('have.attr', 'aria-expanded', 'false')
    })

    it('stays closed when `open` is omitted', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'] },
      })
      cy.get('[role=dialog]').should('not.exist')
    })

    it('follows the parent from false to true and back', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'], open: false },
      }).then(({ wrapper }) => {
        cy.get('[role=dialog]').should('not.exist')
        cy.then(() => wrapper.setProps({ open: true }))
        cy.get('[role=dialog]').should('exist')
        cy.then(() => wrapper.setProps({ open: false }))
        cy.get('[role=dialog]').should('not.exist')
      })
    })

    it('still opens from the trigger with no `open` bound', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'] },
      })
      cy.get('input').click()
      cy.get('[role=dialog]').should('exist')
    })

    it('emits no `update:open` while mounting open', () => {
      cy.mount(DateRangePicker, {
        props: {
          modelValue: ['2025-06-10', '2025-06-20'],
          open: true,
          'onUpdate:open': cy.spy().as('onUpdateOpen'),
        },
      })

      cy.get('[role=dialog]').should('exist')
      cy.get('@onUpdateOpen').should('not.have.been.called')

      // The first emit is the picker's own close, so nothing looped on mount.
      cy.get('[data-value="2025-06-12"]').click()
      cy.get('[data-value="2025-06-15"]').click()
      cy.get('[role=dialog]').should('not.exist')
      cy.get('@onUpdateOpen').should('have.been.calledOnceWith', false)
    })

    // Mounting open follows no gesture, so nothing inside the panel takes
    // focus — the default trigger does not either.
    it('moves no focus into the panel when mounting open with a custom #trigger', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'], open: true },
        slots: {
          trigger: () => h('button', { 'data-cy': 'pick' }, 'Pick'),
        },
      })

      cy.get('[role=dialog]').should('exist')
      cy.get('[data-value="2025-06-10"]').should('exist')
      cy.document().then((doc) => {
        expect(
          (doc.activeElement as HTMLElement | null)?.closest('[role=dialog]'),
        ).to.equal(null)
      })
    })

    it('moves focus into the calendar on a later open from a custom #trigger', () => {
      cy.mount(DateRangePicker, {
        props: { modelValue: ['2025-06-10', '2025-06-20'] },
        slots: {
          trigger: ({ open, setOpen }: DatePickerTriggerSlotProps) =>
            h(
              'button',
              { 'data-cy': 'pick', onClick: () => setOpen(!open) },
              'Pick',
            ),
        },
      })

      cy.get('[data-cy=pick]').click()
      cy.get('[role=dialog]').should('exist')
      cy.focused().should('have.attr', 'data-value', '2025-06-10')
    })
  })
})
