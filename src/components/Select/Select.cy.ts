import Select from './Select.vue'
import { defineComponent, h, ref } from 'vue'

const options = ['abc', 'def', 'xyz']

describe('Select', () => {
  it('Renders', () => {
    cy.mount(Select, { props: { options, placeholder: 'pla' } })

    // basic selection
    cy.get('button').should('have.text', 'pla')
    cy.get('[role=combobox]')
      .should('have.attr', 'aria-expanded', 'false')
      .and('have.class', 'text-start')
    cy.get('[role=presentation]').should('not.exist')

    cy.get('button').click()

    cy.get('[role=combobox]').should('have.attr', 'aria-expanded', 'true')
    cy.get('[role=presentation]').should('exist')
    cy.get('[role=option]').should('have.length', options.length)

    cy.get('[role=combobox]').should('not.have.text', 'def')
    cy.get('[role=option]').eq(1).click()
    cy.get('[role=combobox]').should('have.text', 'def')
  })

  it('sizes', () => {
    const classes = {
      xs: 'min-h-6',
      sm: 'min-h-7',
      md: 'min-h-8',
      lg: 'min-h-10',
    }

    for (const size in classes) {
      cy.mount(Select, { props: { options, size } })
      cy.get('button').click()
      cy.get('[role=option]').should('have.class', classes[size])
    }
  })

  it('renders the trigger at the accepted single-line heights', () => {
    const heights = { xs: 24, sm: 28, md: 32, lg: 40 }

    for (const [size, height] of Object.entries(heights)) {
      cy.mount(Select, { props: { options, size } })
      cy.get('[role=combobox]').should(($el) => {
        expect($el[0].getBoundingClientRect().height).to.equal(height)
      })
    }
  })

  it('falls back to sm geometry for a size outside the union', () => {
    cy.mount(Select, { props: { options, size: 'xl' as never } })
    cy.get('[role=combobox]').should(($el) => {
      expect($el[0].getBoundingClientRect().height).to.equal(28)
    })
  })

  it('v-model', () => {
    cy.mount(Select, {
      props: {
        options,
        'onUpdate:modelValue': cy.spy().as('onUpdate'),
      },
    })

    cy.get('button').click()

    cy.get('@onUpdate').should('not.have.been.called')
    cy.get('[role=option]').eq(1).click()
    cy.get('[role=combobox]').should('have.text', 'def')
    cy.get('@onUpdate').should('have.been.calledWith', 'def')
  })

  it('slots', () => {
    cy.mount(Select, {
      props: { options },
      slots: {
        prefix: h('span', { 'data-cy': 'prefix' }, 'prefix'),
        suffix: h('span', { 'data-cy': 'suffix' }, 'suffix'),
        'item-label': h('span', { 'data-cy': 'item-label' }, 'label'),
        footer: h('span', { 'data-cy': 'footer' }, 'footer'),
      },
    })

    cy.get('[data-cy="prefix"]').should('exist')
    cy.get('[data-cy="suffix"]').should('exist')

    cy.get('button').click()

    cy.get('[data-cy="item-label"]').should('exist')
    cy.get('[data-slot="footer"]').find('[data-cy="footer"]').should('exist')
  })

  it('renders a data-slot="chevron" indicator by default', () => {
    cy.mount(Select, { props: { options } })
    cy.get('[data-slot="trigger"] [data-slot="chevron"]').should('exist')
  })

  it('#item replaces the entire option row', () => {
    cy.mount(Select, {
      props: { options, modelValue: 'def' },
      slots: {
        item: ({ item, selected }: any) =>
          h(
            'div',
            { 'data-cy': 'custom-item', 'data-selected': String(selected) },
            item.label,
          ),
      },
    })

    cy.get('[role=combobox]').click()
    cy.get('[data-cy="custom-item"]').should('have.length', options.length)
    // The default row shell is gone when #item takes over.
    cy.get('[role=option]')
      .first()
      .find('[data-slot="item-list-row"]')
      .should('not.exist')
    cy.get('[data-cy="custom-item"]')
      .eq(1)
      .should('have.attr', 'data-selected', 'true')
  })

  it('a per-option slot wins over the generic #item slot', () => {
    cy.mount(Select, {
      props: {
        options: [
          { label: 'Plain', value: 'plain' },
          { label: 'Special', value: 'special', slot: 'special' },
        ],
      },
      slots: {
        item: () => h('div', { 'data-cy': 'generic-item' }, 'generic'),
        'item-special': () =>
          h('div', { 'data-cy': 'special-item' }, 'special'),
      },
    })

    cy.get('[role=combobox]').click()
    cy.get('[data-cy="generic-item"]').should('have.length', 1)
    cy.get('[data-cy="special-item"]').should('have.length', 1)
  })

  it('exposes clear() and focus()', () => {
    const Harness = defineComponent({
      setup() {
        const selectRef = ref<any>(null)
        const value = ref('def')

        return () =>
          h('div', [
            h(Select, {
              ref: selectRef,
              options,
              modelValue: value.value,
              'onUpdate:modelValue': (next: any) => {
                value.value = next
              },
            }),
            h(
              'button',
              { 'data-cy': 'clear', onClick: () => selectRef.value?.clear() },
              'Clear',
            ),
            h(
              'button',
              {
                'data-cy': 'focus',
                onClick: () => selectRef.value?.focus({ preventScroll: true }),
              },
              'Focus',
            ),
          ])
      },
    })

    cy.mount(Harness)

    cy.get('[role=combobox]').should('have.text', 'def')
    cy.get('[data-cy="clear"]').click()
    cy.get('[role=combobox]').should('have.text', 'Select option')

    cy.get('[data-cy="focus"]').click()
    cy.get('[role=combobox]').should('have.focus')
  })

  it('#footer receives the control slot props', () => {
    cy.mount(Select, {
      props: { options, modelValue: 'def' },
      slots: {
        footer: ({ selectedOption, clear, close }: any) =>
          h('div', [
            h('span', { 'data-cy': 'footer-label' }, selectedOption?.label),
            h('button', { 'data-cy': 'footer-clear', onClick: clear }, 'Clear'),
            h('button', { 'data-cy': 'footer-close', onClick: close }, 'Close'),
          ]),
      },
    })

    cy.get('[role=combobox]').click()
    cy.get('[data-cy="footer-label"]').should('have.text', 'def')
    cy.get('[data-cy="footer-clear"]').click()
    cy.get('[data-cy="footer-label"]').should('have.text', '')
    cy.get('[data-cy="footer-close"]').click()
    cy.get('[data-slot="content"]').should('not.exist')
  })

  it('switches to popper placement when a positioning prop is set', () => {
    cy.mount(Select, {
      props: { options, side: 'bottom', align: 'start', offset: 4 },
    })

    cy.get('[role=combobox]').click()
    cy.get('[data-slot="content"]').should('have.attr', 'data-side', 'bottom')
  })

  it('normalizes mixed string and object options', () => {
    cy.mount(Select, {
      props: {
        options: ['abc', { label: 'Custom', value: 'custom' }, 'xyz'],
      },
    })

    cy.get('[role=combobox]').click()
    cy.get('[role=option]').should('have.length', 3)
    cy.contains('[role=option]', 'abc').should('exist')
    cy.contains('[role=option]', 'Custom').should('exist')
    cy.contains('[role=option]', 'xyz').should('exist')
  })

  it('supports empty string option values', () => {
    cy.mount(Select, {
      props: {
        options: [
          { label: 'Sort by', value: '', disabled: true },
          { label: 'Newest first', value: 'newest' },
          { label: 'Oldest first', value: 'oldest' },
        ],
        modelValue: '',
      },
    })

    cy.get('[role=combobox]').should('contain.text', 'Sort by')
    cy.get('[role=combobox]').click()
    cy.contains('[role=option]', 'Sort by').should('exist')
  })

  it('preserves real values that share the empty sentinel prefix', () => {
    const sentinelLikeValue = '__frappe_ui_select_empty__real-value'

    cy.mount(Select, {
      props: {
        options: [
          { label: 'Empty', value: '' },
          { label: 'Sentinel-like', value: sentinelLikeValue },
        ],
        modelValue: sentinelLikeValue,
      },
    })

    cy.get('[role=combobox]').should('contain.text', 'Sentinel-like')
  })

  it('sizes the trigger to the selected value, not the widest option', () => {
    // Both selects share the same options, so a widest-option strategy would
    // make them equal width. Instead the trigger hugs the *selected value*:
    // the one showing the longer value is wider, and the dropdown expands
    // outward to fit the rest.
    const WidthHarness = defineComponent({
      setup() {
        return () =>
          h('div', { class: 'flex items-start gap-6' }, [
            h(Select, {
              options: ['Short', 'A much longer option label'],
              modelValue: 'Short',
              'data-cy': 'short-value-select',
            }),
            h(Select, {
              options: ['Short', 'A much longer option label'],
              modelValue: 'A much longer option label',
              'data-cy': 'long-value-select',
            }),
          ])
      },
    })

    cy.mount(WidthHarness)

    cy.get('[data-cy="short-value-select"]').then(($short) => {
      const shortWidth = $short[0].getBoundingClientRect().width

      cy.get('[data-cy="long-value-select"]').should(($long) => {
        const longWidth = $long[0].getBoundingClientRect().width
        expect(longWidth).to.be.greaterThan(shortWidth)
      })
    })
  })

  it('renders full width only when width is explicitly set', () => {
    const WidthHarness = defineComponent({
      setup() {
        return () =>
          h('div', { class: 'w-[320px] space-y-4' }, [
            h(Select, {
              options,
              modelValue: 'abc',
              'data-cy': 'auto-width-select',
            }),
            h(Select, {
              options,
              modelValue: 'abc',
              class: 'w-full',
              'data-cy': 'full-width-select',
            }),
          ])
      },
    })

    cy.mount(WidthHarness)

    cy.get('[data-cy="auto-width-select"]').then(($auto) => {
      const autoWidth = $auto[0].getBoundingClientRect().width

      cy.get('[data-cy="full-width-select"]').should(($full) => {
        const fullWidth = $full[0].getBoundingClientRect().width
        expect(fullWidth).to.be.greaterThan(autoWidth)
        expect(fullWidth).to.be.closeTo(320, 1)
      })
    })
  })

  it('forwards accessibility attrs to the trigger', () => {
    cy.mount(Select, {
      props: { options },
      attrs: {
        'aria-label': 'Project status',
        'data-testid': 'project-status-select',
      },
    })

    cy.get('[role=combobox]')
      .should('have.attr', 'aria-label', 'Project status')
      .and('have.attr', 'data-testid', 'project-status-select')
  })

  it('keeps item-aligned positioning when using a custom trigger slot', () => {
    cy.mount(Select, {
      props: {
        options,
        modelValue: 'def',
      },
      slots: {
        trigger: ({ selectedOption }: any) =>
          h(
            'div',
            { 'data-cy': 'trigger-content' },
            selectedOption?.label || 'Pick one',
          ),
      },
    })

    cy.get('[data-cy="trigger-content"]').should('have.text', 'def')
    cy.get('[role=combobox]').click()
    cy.get('[data-slot="content"]')
      .parent()
      .should('have.attr', 'style')
      .and('include', 'min-width')
  })

  it('publishes no data-slot for the custom-trigger measurement overlay', () => {
    // The invisible SelectValue overlay is internal plumbing for reka's
    // item-aligned measurement. It must stay in the DOM but must not carry a
    // public marker — see src/components/shared/selection/types.ts.
    cy.mount(Select, {
      props: { options, modelValue: 'def' },
      slots: {
        trigger: () => h('div', { 'data-cy': 'trigger-content' }, 'Pick one'),
      },
    })

    cy.get('[data-slot="trigger-value"]').should('not.exist')
    // The overlay element itself is still there, doing its job.
    cy.get('[data-slot="trigger"] [aria-hidden="true"]').should('exist')
  })

  it('opens without an enter/exit animation (instant motion)', () => {
    // The menu is anchored item-aligned over the trigger, so a
    // scale-from-trigger entrance would read as a glitch. Both pointer and
    // keyboard opens use the `instant` rhythm (opacity-only, no scale).
    cy.mount(Select, {
      props: { options },
    })

    cy.get('[role=combobox]').click()
    cy.get('[data-slot="content-body"]').should(
      'have.attr',
      'data-motion',
      'instant',
    )
  })

  it('forwards form attrs to the hidden select element', () => {
    const onSubmit = cy.spy().as('onSubmit')

    const FormHarness = defineComponent({
      setup() {
        const value = ref('def')

        function handleSubmit(event: SubmitEvent) {
          event.preventDefault()
          onSubmit(
            Object.fromEntries(
              new FormData(event.target as HTMLFormElement).entries(),
            ),
          )
        }

        return () =>
          h('form', { onSubmit: handleSubmit }, [
            h(Select, {
              modelValue: value.value,
              'onUpdate:modelValue': (nextValue) => {
                value.value = nextValue
              },
              name: 'status',
              required: true,
              autocomplete: 'organization-title',
              options,
            }),
            h('button', { type: 'submit' }, 'Submit'),
          ])
      },
    })

    cy.mount(FormHarness)

    cy.get('[role=combobox]').click()

    cy.get('select').should('have.attr', 'name', 'status')
    cy.get('select').should('have.attr', 'required')
    cy.get('select').should('have.attr', 'autocomplete', 'organization-title')

    cy.get('[role="combobox"]').type('{esc}', { force: true })
    cy.get('[data-slot="content"]').should('not.exist')
    cy.contains('button', 'Submit').click()

    cy.get('@onSubmit').should('have.been.calledWithMatch', {
      status: 'def',
    })
  })

  it('renders empty state', () => {
    cy.mount(Select, {
      props: { options: [] },
      slots: {
        empty: h('span', { 'data-cy': 'empty' }, 'Nothing to pick'),
      },
    })

    cy.get('[role=combobox]').click()
    cy.get('[data-slot="empty"]').find('[data-cy="empty"]').should('exist')
  })

  it('disabled', () => {
    cy.mount(Select, {
      props: { options, disabled: true },
    })

    cy.get('button').should('have.class', 'cursor-not-allowed')
  })

  // Regression: ItemListRow's `hasRenderableContent` treats any component
  // vnode as renderable, so a fallback `<OptionIcon>` left in the slot
  // tree (even when `icon` is falsy and OptionIcon itself renders nothing)
  // was enough to keep ItemListRow painting an empty prefix container —
  // visible as a stray left gap from the parent's `flex gap-2`.
  describe('item-prefix container', () => {
    it('omits the prefix container when no icon and no #item-prefix slot', () => {
      cy.mount(Select, { props: { options } })

      cy.get('[role=combobox]').click()
      cy.get('[role=option]')
        .first()
        .find('[data-slot="item-prefix"]')
        .should('not.exist')
    })

    it('renders the prefix container when option has an icon', () => {
      cy.mount(Select, {
        props: {
          options: [{ label: 'Apple', value: 'apple', icon: 'lucide-apple' }],
        },
      })

      cy.get('[role=combobox]').click()
      cy.get('[role=option]')
        .first()
        .find('[data-slot="item-prefix"]')
        .should('exist')
      cy.get('[role=option]').first().find('.lucide-apple').should('exist')
    })

    it('renders the prefix container when consumer provides #item-prefix', () => {
      cy.mount(Select, {
        props: { options },
        slots: {
          'item-prefix': () => h('span', { 'data-cy': 'tpl-prefix' }, 'P'),
        },
      })

      cy.get('[role=combobox]').click()
      cy.get('[role=option]')
        .first()
        .find('[data-slot="item-prefix"]')
        .should('exist')
      cy.get('[role=option]')
        .first()
        .find('[data-cy="tpl-prefix"]')
        .should('exist')
    })
  })

  describe('shared labeling contract', () => {
    it('renders label and links it to the trigger via for/id', () => {
      cy.mount(Select, {
        props: { options, label: 'Fruit' },
      })
      cy.get('[data-slot="trigger"]').then(($trigger) => {
        const id = $trigger.attr('id')!
        cy.get(`label[for="${id}"]`).should('contain.text', 'Fruit')
      })
    })

    it('renders description and wires aria-describedby on trigger', () => {
      cy.mount(Select, {
        props: {
          options,
          label: 'Fruit',
          description: 'Pick one fruit.',
        },
      })
      cy.get('[data-slot="trigger"]').then(($trigger) => {
        const id = $trigger.attr('id')!
        const describedBy = $trigger.attr('aria-describedby')!
        expect(describedBy).to.equal(`${id}-description`)
        cy.get(`#${id}-description`).should('contain.text', 'Pick one fruit.')
      })
    })

    it('renders error with aria-invalid + aria-errormessage and suppresses description', () => {
      cy.mount(Select, {
        props: {
          options,
          label: 'Fruit',
          description: 'helper',
          error: 'Required',
        },
      })
      cy.get('[data-slot="trigger"]')
        .should('have.attr', 'aria-invalid', 'true')
        .then(($trigger) => {
          const id = $trigger.attr('id')!
          expect($trigger.attr('aria-errormessage')).to.equal(`${id}-error`)
          cy.get(`#${id}-error`).should('contain.text', 'Required')
          cy.get(`#${id}-description`).should('not.exist')
        })
    })

    it('renders required indicator and forwards aria-required', () => {
      cy.mount(Select, {
        props: { options, label: 'Fruit', required: true },
      })
      cy.get('[data-slot="trigger"]').should(
        'have.attr',
        'aria-required',
        'true',
      )
      cy.contains('label', 'Fruit').within(() => {
        cy.get('span[aria-hidden="true"]').should('contain.text', '*')
      })
    })

    it('honors an explicit id over the generated one', () => {
      cy.mount(Select, {
        props: { options, id: 'my-select-id', label: 'Fruit' },
      })
      cy.get('[data-slot="trigger"]').should('have.attr', 'id', 'my-select-id')
      cy.get('label[for="my-select-id"]').should('exist')
    })

    it('flips data-invalid on the trigger when error is set', () => {
      cy.mount(Select, {
        props: { options, label: 'Fruit', error: 'Required' },
      })
      cy.get('[data-slot="trigger"]').should(
        'have.attr',
        'data-invalid',
        'true',
      )
    })

    it('renders without a labeling wrapper when no labeling props are set', () => {
      cy.mount(Select, { props: { options } })
      cy.get('[data-slot="trigger"]').should('exist')
      cy.get('label').should('not.exist')
    })
  })

  // INP-Q2: one empty value for the single-value half of the family.
  describe('the empty value is null', () => {
    it('clear() emits null, not undefined', () => {
      const onUpdate = cy.spy().as('onUpdate')
      cy.mount(Select, {
        props: { options, modelValue: 'def', 'onUpdate:modelValue': onUpdate },
      }).then((mounted: any) => {
        const vm = mounted.component ?? mounted.wrapper?.vm ?? mounted
        vm?.clear?.()
      })

      cy.get('@onUpdate').should('have.been.calledOnce')
      cy.get('@onUpdate').should('have.been.calledWith', null)
      cy.get('@onUpdate').then((spy: any) => {
        expect(spy.firstCall.args[0]).to.be.null
      })
    })

    it('the #trigger slot clear() emits null too', () => {
      const onUpdate = cy.spy().as('onUpdate')
      cy.mount(Select, {
        props: { options, modelValue: 'def', 'onUpdate:modelValue': onUpdate },
        slots: {
          trigger: ({ clear }: any) =>
            h('button', { 'data-cy': 'slot-clear', onClick: clear }, 'Clear'),
        },
      })

      cy.get('[data-cy="slot-clear"]').click()
      cy.get('@onUpdate').then((spy: any) => {
        expect(spy.firstCall.args[0]).to.be.null
      })
    })

    it('leaves an untouched model alone', () => {
      // A `defineModel` default is local to the child, so writing one here
      // would leave a parent `v-model` on `undefined` while this component
      // read `null`, and a caller watching for `null` would never fire.
      const onUpdate = cy.spy().as('onUpdate')
      cy.mount(Select, {
        props: {
          options,
          modelValue: undefined,
          'onUpdate:modelValue': onUpdate,
        },
      })

      cy.get('[role=combobox]').should('have.text', 'Select option')
      cy.get('@onUpdate').should('not.have.been.called')
    })

    it('emits null from clear even when the model started undefined', () => {
      const onUpdate = cy.spy().as('onUpdate')
      cy.mount(Select, {
        props: {
          options,
          modelValue: undefined,
          'onUpdate:modelValue': onUpdate,
        },
      }).then((mounted: any) => {
        const vm = mounted.component ?? mounted.wrapper?.vm ?? mounted
        vm?.clear?.()
      })

      cy.get('@onUpdate').should('have.been.calledOnce')
      cy.get('@onUpdate').then((spy: any) => {
        expect(spy.firstCall.args[0]).to.be.null
      })
    })

    it('renders the placeholder for null and for undefined alike', () => {
      cy.mount(Select, { props: { options, modelValue: null } })
      cy.get('[role=combobox]').should('have.text', 'Select option')

      cy.mount(Select, { props: { options, modelValue: undefined } })
      cy.get('[role=combobox]').should('have.text', 'Select option')
    })

    it('still round-trips an empty string as a real value', () => {
      const withNone = [{ label: 'None', value: '' }, ...options]
      const onUpdate = cy.spy().as('onUpdate')
      cy.mount(Select, {
        props: {
          options: withNone,
          modelValue: 'def',
          'onUpdate:modelValue': onUpdate,
        },
      })

      cy.get('[role=combobox]').click()
      cy.get('[role=option]').contains('None').click()
      cy.get('@onUpdate').should('have.been.calledWith', '')
    })
  })
})

describe('Select in popper mode', () => {
  // `side`/`align`/`offset` switch Select to popper positioning, which reka
  // doesn't size to the viewport. A long list must still fit on screen.
  it('keeps a long list inside the viewport', () => {
    cy.viewport(800, 400)
    const long = Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`)
    cy.mount(Select, { props: { options: long, side: 'bottom' } })
    cy.get('button').first().click()
    cy.get('[data-slot=content]').should(($content) => {
      const r = $content[0].getBoundingClientRect()
      expect(r.bottom).to.be.at.most(400)
    })
  })
})
