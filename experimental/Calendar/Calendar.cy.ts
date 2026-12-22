import { h } from 'vue'
import Calendar from './Calendar.vue'
import type { CalendarEvent } from './types'

function monthYear(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const today = monthYear()

/**
 * A weekday (0 = Sunday) of the current week. Weeks run Sunday to Saturday,
 * so a span over Monday to Wednesday sits inside one week row whatever day
 * the suite runs on; the month grid pads with neighbouring months, so it
 * shows those days whichever month they fall in.
 */
function thisWeek(weekday: number) {
  return monthYear(weekday - new Date().getDay())
}

const events: CalendarEvent[] = [
  {
    id: 'EV-001',
    title: 'Design review',
    participant: 'Jane Doe',
    venue: 'Room 1',
    fromDate: today,
    toDate: today,
    fromTime: '10:00',
    toTime: '11:00',
    color: 'blue',
  },
  {
    id: 'EV-002',
    title: 'Team offsite',
    participant: 'John Doe',
    venue: 'HQ',
    fromDate: today,
    toDate: today,
    fromTime: '00:00',
    toTime: '02:00',
    color: 'amber',
    isFullDay: true,
  },
]

describe('Calendar', () => {
  // Below the `sm` breakpoint the Month view stacks days instead of drawing
  // week rows; the desktop specs want the rows.
  beforeEach(() => cy.viewport(1024, 768))

  // Behavior 1: renders with default props
  it('renders the month view with the default header', () => {
    cy.mount(Calendar, { props: { events: [] } })

    // Weekday strip and a 7-column grid
    for (const day of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) {
      cy.contains(day).should('exist')
    }
    // Default header controls
    cy.contains('button', 'Today').should('exist')
    cy.contains('Month').should('exist')
  })

  it('opens the week on the weekStart day', () => {
    cy.mount(Calendar, { props: { events: [], config: { weekStart: 1 } } })

    cy.get('[data-day-name]').first().should('have.text', 'Mon')
    cy.get('[data-day-name]').last().should('have.text', 'Sun')
  })

  it('drags the last day of a Monday week back a day in the week view', () => {
    const sunday = monthYear(6 - ((new Date().getDay() + 6) % 7))
    const saturday = monthYear(5 - ((new Date().getDay() + 6) % 7))
    const onUpdate = cy.spy().as('update')
    cy.mount(Calendar, {
      props: {
        events: [
          {
            id: 'EV-SUN',
            title: 'Brunch',
            fromDate: sunday,
            toDate: sunday,
            fromTime: '10:00',
            toTime: '11:00',
            color: 'blue',
          },
        ],
        config: { isEditMode: true, defaultMode: 'Week', weekStart: 1 },
        onUpdate,
      },
    })

    cy.get('.event')
      .filter(':contains("Brunch")')
      .then(($event) => {
        const box = $event[0].getBoundingClientRect()
        const column = document.querySelector('[data-day-columns]')!
        const width = column.clientWidth / 7
        const x = box.left + box.width / 2
        const y = box.top + box.height / 2
        cy.wrap($event).trigger('mousedown', { clientX: x, clientY: y })
        cy.window().trigger('mousemove', { clientX: x - width, clientY: y })
        cy.window().trigger('mouseup', { clientX: x - width, clientY: y })
      })
    cy.get('@update')
      .its('firstCall.args.0')
      .should('include', { fromDate: saturday, fromTime: '10:00:00' })
  })

  // Behavior 2: value round-trip — Calendar has no v-model; the nearest
  // equivalent is events in via props, CRUD out via emits.
  it('renders events from props and emits delete', () => {
    cy.mount(Calendar, {
      props: {
        events,
        config: { isEditMode: true, enableShortcuts: true },
        onDelete: cy.spy().as('onDelete'),
      },
    })

    cy.contains('Design review').should('exist')
    cy.contains('Team offsite').should('exist')

    // Open the event popover (single click applies after a 200ms delay) and
    // wait for it — the shortcut is armed by the popover actually opening, not
    // by the click — then delete it with the keyboard shortcut.
    cy.contains('Design review').click()
    cy.get('[data-slot=content]').should('exist')
    cy.get('body').type('{del}')
    cy.get('@onDelete').should('have.been.calledWith', 'EV-001')
    cy.contains('Design review').should('not.exist')

    // The pill unmounted with its popover still open, so no `close` came to
    // take the listener down. A second press must find nothing listening.
    cy.get('body').type('{del}')
    cy.get('@onDelete').should('have.been.calledOnce')
  })

  // The delete shortcut listens on the document, so it hears keys that belong
  // to something else. Backspace in a text field is an edit.
  it('leaves Backspace to a text field while the popover is open', () => {
    cy.mount(Calendar, {
      props: {
        events,
        config: { isEditMode: true, enableShortcuts: true },
        onDelete: cy.spy().as('onDelete'),
      },
      slots: {
        'event-popover-content': () => h('input', { 'data-cy': 'note' }),
      },
    })

    cy.contains('Design review').click()
    cy.get('[data-cy=note]').type('ab{backspace}')
    cy.get('[data-cy=note]').should('have.value', 'a')
    cy.get('@onDelete').should('not.have.been.called')
    cy.contains('Design review').should('exist')
  })

  // A consumer that takes over the click never opens the popover, so nothing
  // should be listening for the shortcut. It used to arm anyway — the popover
  // announced an open it never performed — and stayed armed, swallowing
  // Backspace and Delete across the page for the rest of its life.
  it('does not arm the delete shortcut when onClick suppresses the popover', () => {
    cy.mount(Calendar, {
      props: {
        events,
        config: { isEditMode: true, enableShortcuts: true },
        onClick: cy.spy().as('onClick'),
        onDelete: cy.spy().as('onDelete'),
      },
    })

    cy.contains('Design review').click()
    cy.get('@onClick').should('have.been.called')
    cy.get('[data-slot=content]').should('not.exist')

    cy.get('body').type('{del}')
    cy.get('@onDelete').should('not.have.been.called')
    cy.contains('Design review').should('exist')
  })

  it('draws a multi-day event as one bar in the month view', () => {
    cy.mount(Calendar, {
      props: {
        events: [
          {
            id: 'EV-STAY',
            title: 'Offsite',
            fromDate: thisWeek(1),
            toDate: thisWeek(3),
            isFullDay: true,
            color: 'cyan',
          },
        ],
      },
    })

    // One bar across the stay's three days, never a copy per day.
    cy.get('.event')
      .filter(':contains("Offsite")')
      .should('have.length', 1)
      .then(($bar) => {
        const cell = $bar.closest('[data-week-row]')
        const cellWidth = cell.width()! / 7
        expect($bar.width()!).to.be.greaterThan(cellWidth * 1.5)
      })
  })

  it('sizes a month row to its day and shows every event in it', () => {
    const titles = [
      'Standup',
      'Design review',
      'Interview',
      'Team lunch',
      'Retro',
    ]
    cy.mount(Calendar, {
      props: {
        events: titles.map((title, i) => ({
          id: `EV-${i}`,
          title,
          fromDate: today,
          toDate: today,
          fromTime: `${9 + i}:00`,
          toTime: `${10 + i}:00`,
        })),
      },
    })

    // Five events on one day: all five rendered, nothing folded behind a
    // count.
    for (const title of titles)
      cy.contains('.event', title).should('be.visible')
    cy.contains('more').should('not.exist')
  })

  it('names the month on its first day, and draws the days around the month quieter', () => {
    // Pinned mid-month: today's own number is a bare pill, so on the 1st the
    // label would not be there to find. August 2026 starts on a Saturday, so
    // its first row runs 26 July to 1 August.
    cy.clock(new Date(2026, 7, 15), ['Date'])
    cy.mount(Calendar, { props: { events: [] } })

    cy.get('[data-strip-date]').first().as('firstWeek')
    cy.get('@firstWeek').contains('button', '1 Aug').should('exist')
    cy.get('@firstWeek')
      .contains('button', /^\s*31\s*$/)
      .then(($july) => {
        cy.get('@firstWeek')
          .contains('button', '1 Aug')
          .should(($august) => {
            expect(getComputedStyle($july[0]!).color).not.to.equal(
              getComputedStyle($august[0]!).color,
            )
          })
      })
  })

  // A phone's month is the same grid a size down, not a stack: the rows stay
  // and a stay still runs as one bar across its days.
  it('keeps the grid on a narrow screen', () => {
    cy.viewport(390, 800)
    cy.mount(Calendar, {
      props: {
        events: [
          {
            id: 'EV-STAY',
            title: 'Offsite',
            fromDate: thisWeek(1),
            toDate: thisWeek(3),
            isFullDay: true,
          },
        ],
      },
    })

    cy.get('[data-week-row]').should('have.length.at.least', 4)
    cy.contains('.event', 'Offsite').should('exist')
  })

  // Carried over: an event that began yesterday and has not finished. The Day
  // view is showing today, which is neither the day it starts nor a day it owns
  // outright, and it still has to be on screen.
  it('shows an event carried over from yesterday in the day view', () => {
    cy.mount(Calendar, {
      props: {
        events: [
          {
            id: 'EV-CARRY',
            title: 'Afterparty',
            fromDate: monthYear(-1),
            toDate: today,
            fromTime: '23:00',
            toTime: '02:00',
            color: 'violet',
          },
          {
            id: 'EV-LONG',
            title: 'Conference',
            fromDate: monthYear(-1),
            toDate: monthYear(1),
            fromTime: '09:00',
            toTime: '17:00',
            color: 'cyan',
          },
        ],
        config: { defaultMode: 'Day' },
      },
    })

    cy.contains('Afterparty').should('exist')
    cy.contains('Conference').should('exist')
  })

  it('puts a multi-day event in the all-day row and splits an overnight one', () => {
    cy.mount(Calendar, {
      props: {
        events: [
          {
            id: 'EV-STAY',
            title: 'Offsite',
            fromDate: thisWeek(1),
            toDate: thisWeek(2),
            isFullDay: true,
            color: 'cyan',
          },
          {
            id: 'EV-NIGHT',
            title: 'Release night',
            fromDate: thisWeek(1),
            toDate: thisWeek(2),
            fromTime: '22:00',
            toTime: '02:00',
            color: 'violet',
          },
        ],
        config: { defaultMode: 'Week' },
      },
    })

    // The all-day row holds the stay as a bar spanning its days.
    cy.get('[data-day-columns]')
      .first()
      .within(() => {
        cy.contains('.event', 'Offsite').should('exist')
      })
    // The overnight event shows once per day in the time grid, each piece
    // still labelled with the whole event's times.
    cy.get('[data-time-grid] .event')
      .filter(':contains("Release night")')
      .should('have.length', 2)
      .each(($piece) => {
        expect($piece.text()).to.contain('10 pm – 2 am')
      })
  })

  it('emits rangeChange with the visible range on mount', () => {
    cy.mount(Calendar, {
      props: { events: [], onRangeChange: cy.spy().as('onRangeChange') },
    })

    cy.get('@onRangeChange').should('have.been.calledWithMatch', {
      view: 'Month',
      startDate: Cypress.sinon.match.string,
      endDate: Cypress.sinon.match.string,
    })
  })

  // Behavior 3: disabled / loading — N/A, the component has neither.

  // Behavior 4: keyboard
  it('switches views and navigates with keyboard shortcuts', () => {
    cy.mount(Calendar, { props: { events: [] } })

    // w -> Week view (time gutter appears)
    cy.get('body').type('w')
    cy.contains('All day').should('exist')

    // m -> back to Month view
    cy.get('body').type('m')
    cy.contains('All day').should('not.exist')

    // a -> Agenda, which lists days rather than drawing a grid. Mounted with
    // no events, so it is the empty month it reports.
    cy.get('body').type('a')
    cy.contains('Nothing on between').should('exist')
    cy.contains('All day').should('not.exist')
    cy.get('body').type('m')

    // ArrowRight moves forward, t returns to today
    cy.contains('button', 'Today')
      .parent()
      .parent()
      .then(() => {
        const startTitle = new Date().toLocaleString('en', { month: 'long' })
        cy.get('body').type('{rightarrow}')
        cy.get('body').type('t')
        cy.contains(startTitle).should('exist')
      })
  })

  // A month that fits with room to spare below it, as a strip with a spacer
  // under its rows has, is not scrolled by coming back to it. The next month's
  // top week was kept at the top, and here that is December's last week, so
  // the strip ran down to its end: a scroll that a consumer hiding its bars on
  // scroll took for the reader's own.
  it('does not scroll a month that fits when Today brings it back', () => {
    cy.clock(new Date(2026, 11, 17, 10).getTime(), ['Date'])
    cy.mount(Calendar, { props: { events: [] } })

    const scrolls: number[] = []
    cy.get('body').type('{rightarrow}')
    cy.contains('January').should('exist')
    cy.get('[data-week-row]')
      .first()
      .parent()
      .then(($rows) => {
        const scroller = $rows[0]!.parentElement!
        scroller.style.flex = 'none'
        scroller.style.height = '300px'
        $rows[0]!.style.minHeight = 'calc(100% + 56px)'
        scroller.addEventListener('scroll', () =>
          scrolls.push(scroller.scrollTop),
        )
      })
    cy.get('body').type('t')
    cy.contains('December').should('exist')
    cy.wait(100).then(() => expect(scrolls).to.deep.equal([]))
  })

  it('ignores shortcuts when enableShortcuts is off', () => {
    cy.mount(Calendar, {
      props: { events: [], config: { enableShortcuts: false } },
    })

    cy.get('body').type('w')
    cy.contains('All day').should('not.exist')
  })

  // Anything layered over the calendar owns the keyboard. The shortcuts are bare
  // letters, so without this they reached straight through an open dialog and
  // switched the view behind it.
  it('ignores shortcuts while an overlay is open', () => {
    cy.mount(Calendar, { props: { events: [] } })

    // The month/year button is the header's first control; its picker is a dialog.
    cy.get('button').first().click()
    cy.get('[role=dialog]').should('exist')

    cy.get('body').type('w')
    cy.contains('All day').should('not.exist')

    // Closed again, the same key does what it always did.
    cy.get('body').type('{esc}')
    cy.get('[role=dialog]').should('not.exist')
    cy.get('body').type('w')
    cy.contains('All day').should('exist')
  })

  // Behavior 5: every documented slot renders
  it('renders the #header slot with its props', () => {
    cy.mount(Calendar, {
      props: { events: [] },
      slots: {
        header: (props: any) =>
          h('div', { 'data-cy': 'custom-header' }, [
            h('span', { 'data-cy': 'title' }, props.currentMonthYear),
            h('span', { 'data-cy': 'view' }, props.activeView),
          ]),
      },
    })

    cy.get('[data-cy=custom-header]').should('exist')
    cy.get('[data-cy=view]').should('have.text', 'Month')
    cy.get('[data-cy=title]').should('not.be.empty')
    // The default header is replaced
    cy.contains('button', 'Today').should('not.exist')
  })

  // The default header binds DatePicker's `#trigger` slot prop `toggle`. The
  // picker's slot props are a public contract, so a rename there breaks this
  // button silently — nothing throws, the month picker just stops opening.
  it('opens the month picker from the default header', () => {
    cy.mount(Calendar, { props: { events: [] } })

    cy.get('[role=dialog]').should('not.exist')
    // The month/year button is the header's first control.
    cy.get('button').first().click()
    cy.get('[role=dialog]').should('exist')
    cy.get('[aria-label=cycle-calendar-view]').should('exist')
  })

  // `Calendar` forwards the slot to every view whether or not the consumer
  // filled it; an empty forward still yields to the popover's own content.
  it('renders the default popover content when the slot is not filled', () => {
    cy.mount(Calendar, { props: { events } })
    cy.contains('Design review').click()
    cy.get('[data-slot=content]').should('contain.text', 'Jane Doe')
  })

  it('renders the #event-popover-content slot inside the event popover', () => {
    cy.mount(Calendar, {
      props: { events },
      slots: {
        'event-popover-content': (props: any) =>
          h(
            'div',
            { 'data-cy': 'custom-popover' },
            `custom: ${props.calendarEvent.title}`,
          ),
      },
    })

    cy.contains('Design review').click()
    cy.get('[data-cy=custom-popover]').should(
      'have.text',
      'custom: Design review',
    )
  })

  describe('on an RTL page', () => {
    beforeEach(() => {
      document.documentElement.dir = 'rtl'
    })
    afterEach(() => {
      document.documentElement.dir = ''
    })

    // Columns run Sunday to Saturday from the right edge.
    function columnFromRight($row: JQuery<HTMLElement>, x: number) {
      const row = $row[0].getBoundingClientRect()
      return Math.floor(((row.right - x) / row.width) * 7)
    }

    it('lays a multi-day bar over its own days', () => {
      cy.mount(Calendar, {
        props: {
          events: [
            {
              id: 'EV-STAY',
              title: 'Offsite',
              fromDate: thisWeek(1),
              toDate: thisWeek(3),
              isFullDay: true,
              color: 'cyan',
            },
          ],
        },
      })

      cy.get('.event')
        .filter(':contains("Offsite")')
        .then(($bar) => {
          const bar = $bar[0].getBoundingClientRect()
          const $row = $bar.closest('[data-week-row]') as JQuery<HTMLElement>
          expect(columnFromRight($row, bar.right - 2)).to.eq(1)
          expect(columnFromRight($row, bar.left + 2)).to.eq(3)
        })
    })

    it('moves an event one day on when dragged one cell to the left, drawing it only there on the way', () => {
      const onUpdate = cy.spy().as('update')
      cy.mount(Calendar, {
        props: {
          events: [
            {
              id: 'EV-DRAG',
              title: 'Drag me',
              fromDate: thisWeek(2),
              toDate: thisWeek(2),
              isFullDay: true,
              color: 'green',
            },
          ],
          config: { isEditMode: true },
          onUpdate,
        },
      })

      const pointer = { isPrimary: true, button: 0 }
      cy.get('.event')
        .filter(':contains("Drag me")')
        .then(($event) => {
          const box = $event[0].getBoundingClientRect()
          const $row = $event.closest('[data-week-row]') as JQuery<HTMLElement>
          const cell = $row[0].getBoundingClientRect().width / 7
          const x = box.left + box.width / 2
          const y = box.top + box.height / 2
          cy.wrap($event).trigger('pointerdown', {
            ...pointer,
            clientX: x,
            clientY: y,
          })
          cy.window().trigger('pointermove', {
            ...pointer,
            clientX: x - cell,
            clientY: y,
          })
          cy.get('.event')
            .filter(':contains("Drag me")')
            .should(($dragged) => {
              expect($dragged).to.have.length(1)
              const moved = $dragged[0].getBoundingClientRect()
              expect(columnFromRight($row, moved.left + moved.width / 2)).to.eq(
                3,
              )
            })
          cy.get('@update').should('not.have.been.called')
          cy.window().trigger('pointerup', {
            ...pointer,
            clientX: x - cell,
            clientY: y,
          })
        })
      cy.get('@update').should('have.been.calledOnce')
      cy.get('@update')
        .its('firstCall.args.0')
        .should('include', { fromDate: thisWeek(3), toDate: thisWeek(3) })
    })

    it('moves an event one day on when dragged one column to the left in the week view', () => {
      const onUpdate = cy.spy().as('update')
      cy.mount(Calendar, {
        props: {
          events: [
            {
              id: 'EV-WEEK',
              title: 'Standup',
              fromDate: thisWeek(2),
              toDate: thisWeek(2),
              fromTime: '10:00',
              toTime: '11:00',
              color: 'blue',
            },
          ],
          config: { isEditMode: true, defaultMode: 'Week' },
          onUpdate,
        },
      })

      cy.get('.event')
        .filter(':contains("Standup")')
        .then(($event) => {
          const box = $event[0].getBoundingClientRect()
          const column = document.querySelector('[data-day-columns]')!
          const width = column.clientWidth / 7
          const x = box.left + box.width / 2
          const y = box.top + box.height / 2
          cy.wrap($event).trigger('mousedown', { clientX: x, clientY: y })
          cy.window().trigger('mousemove', { clientX: x - width, clientY: y })
          cy.window().trigger('mouseup', { clientX: x - width, clientY: y })
        })
      cy.get('@update')
        .its('firstCall.args.0')
        .should('include', { fromDate: thisWeek(3), fromTime: '10:00:00' })
    })

    it('opens the event popover toward the reading start in the week view', () => {
      cy.mount(Calendar, {
        props: {
          events: [
            {
              id: 'EV-POP',
              title: 'Review',
              fromDate: thisWeek(3),
              toDate: thisWeek(3),
              fromTime: '10:00',
              toTime: '11:00',
              color: 'blue',
            },
          ],
          config: { defaultMode: 'Week' },
        },
      })

      cy.get('.event').filter(':contains("Review")').click()
      cy.get('.event')
        .filter(':contains("Review")')
        .then(($event) => {
          const event = $event[0].getBoundingClientRect()
          cy.get('[data-reka-popper-content-wrapper]').should(($popover) => {
            expect($popover[0].getBoundingClientRect().left).to.be.at.least(
              event.right - 1,
            )
          })
        })
    })

    it('goes forward with ArrowLeft and back with ArrowRight', () => {
      cy.mount(Calendar, { props: { events: [] } })

      const month = (offset: number) => {
        const date = new Date()
        date.setDate(1)
        date.setMonth(date.getMonth() + offset)
        return date.toLocaleString('en', { month: 'long' })
      }
      cy.get('body').type('{leftarrow}')
      cy.contains(month(1)).should('exist')
      cy.get('body').type('{rightarrow}{rightarrow}')
      cy.contains(month(-1)).should('exist')
    })
  })

  describe('Agenda view', () => {
    // Two events either side of a three-day hole, both inside the window.
    const spread: CalendarEvent[] = [
      {
        id: 'AG-1',
        title: 'Kickoff',
        fromDate: monthYear(1),
        toDate: monthYear(1),
        fromTime: '10:00',
        toTime: '11:00',
      },
      {
        id: 'AG-2',
        title: 'Retro',
        fromDate: monthYear(5),
        toDate: monthYear(5),
        fromTime: '15:00',
        toTime: '16:00',
      },
    ]

    it('lists only the days that have something on them', () => {
      cy.mount(Calendar, {
        props: { events: spread, config: { defaultMode: 'Agenda' } },
      })

      cy.contains('Kickoff').should('exist')
      cy.contains('Retro').should('exist')
      // The days between the two hold nothing, so they are not listed at all.
      cy.get('[data-strip-date]').should('have.length', 2)
    })

    it('groups the cards by week', () => {
      cy.mount(Calendar, {
        props: { events: spread, config: { defaultMode: 'Agenda' } },
      })

      // Whichever days of the week the 1st and the 5th land on, the cards sit
      // under at least one week label.
      cy.get('[data-strip-week]').should('exist')
      // Each of these days holds one event, which the row itself already says.
      cy.contains('1 event').should('not.exist')
    })

    it('lists the days already spent, and marks today among them', () => {
      // The 1st of the month under way: already spent unless today is the 1st,
      // in which case it is today — listed either way, which is the point.
      const firstOfMonth = (() => {
        const now = new Date()
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
      })()

      cy.mount(Calendar, {
        props: {
          events: [
            {
              id: 'AG-PAST',
              title: 'Month opener',
              fromDate: firstOfMonth,
              toDate: firstOfMonth,
              fromTime: '09:00',
              toTime: '09:15',
            },
            {
              id: 'AG-TODAY',
              title: 'Today standup',
              fromDate: monthYear(),
              toDate: monthYear(),
              fromTime: '10:00',
              toTime: '10:15',
            },
          ],
          config: { defaultMode: 'Agenda' },
        },
      })

      // The month runs whole, so a day behind today is still part of it — the
      // view scrolls to today rather than cutting the month short at it.
      cy.contains('Month opener').should('exist')
      cy.get('[data-today]').should('exist')
    })

    // A list is a blank panel whether the span is empty or the events have not
    // arrived, and only one of the two is worth saying out loud.
    it('waits before saying a span has nothing on it', () => {
      cy.mount(Calendar, {
        props: { events: [], loading: true, config: { defaultMode: 'Agenda' } },
      })
      cy.contains('Nothing on between').should('not.exist')

      // Named by the months the header names, not the week-padded dates the
      // list happens to start and end on. The clock is pinned so the sentence
      // is the same one every day: the span from August runs to October.
      cy.clock(new Date(2026, 7, 20), ['Date'])
      cy.mount(Calendar, {
        props: { events: [], config: { defaultMode: 'Agenda' } },
      })
      cy.contains('Nothing on between August and October.').should('exist')
    })

    it('renders the row slots, the participant one without the field', () => {
      // One event with a `participant`, one without: the slot is the consumer's
      // to fill on either, so the row renders it for both.
      const unattended = { ...events[1], participant: undefined }
      cy.mount(Calendar, {
        props: {
          events: [events[0], unattended],
          config: { defaultMode: 'Agenda' },
        },
        slots: {
          'event-description': (props: any) =>
            h(
              'span',
              { 'data-cy': 'row-description' },
              `at ${props.date.getDate()}`,
            ),
          'event-suffix': (props: any) =>
            h('span', { 'data-cy': 'row-suffix' }, props.calendarEvent.title),
          'event-participant': (props: any) =>
            h('span', { 'data-cy': 'row-participant' }, props.calendarEvent.id),
        },
      })

      cy.get('[data-cy=row-description]').first().should('contain.text', 'at')
      cy.get('[data-cy=row-suffix]').should('have.length', 2)
      cy.get('[data-cy=row-participant]').should('have.length', 2)
      cy.contains('[data-cy=row-participant]', 'EV-002').should('exist')
    })
  })
})
