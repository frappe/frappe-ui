import Dropdown from './Dropdown.vue'
import Switch from '../Switch/Switch.vue'
import { defineComponent, h, ref } from 'vue'

const options = [
  { label: 'Edit', icon: 'lucide-edit' },
  {
    label: 'Delete',
    icon: 'lucide-trash-2',
    theme: 'red',
  },
]

const submenuActions = [
  {
    label: 'New',
    icon: 'lucide-plus',
    submenu: [
      {
        label: 'New Document',
        icon: 'lucide-file-plus',
        onClick: () => console.log('New Document clicked'),
      },
      {
        label: 'New Template',
        icon: 'lucide-file-text',
        onClick: () => console.log('New Template clicked'),
      },
    ],
  },
  {
    label: 'Edit',
    icon: 'lucide-edit',
    onClick: () => console.log('Edit clicked'),
  },
]

const nestedSubmenuActions = [
  {
    label: 'Share',
    icon: 'lucide-share',
    submenu: [
      {
        label: 'Copy link',
        icon: 'lucide-link',
        onClick: () => console.log('Copy link clicked'),
      },
      {
        label: 'Invite people',
        icon: 'lucide-user-plus',
        submenu: [
          {
            label: 'Invite by email',
            icon: 'lucide-mail',
            onClick: () => console.log('Invite by email clicked'),
          },
          {
            label: 'Share in Slack',
            icon: 'lucide-message-circle',
            onClick: () => console.log('Share in Slack clicked'),
          },
        ],
      },
    ],
  },
]

describe('Dropdown', () => {
  it('Rendering', () => {
    cy.mount(Dropdown, { props: { options } })

    cy.get('[role=menu]').should('not.exist')
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[role=menu]').should('exist')

    cy.get('[role=menuitem]')
      .eq(1)
      .should('contain.text', 'Delete')
      .within(() => {
        // Danger rows use the same ink as the ghost red Button; ink-red-5
        // is too dim against the dark-mode menu surface.
        cy.contains('Delete').should('have.class', 'text-ink-red-7')
        cy.get('.lucide-trash-2').should('have.class', 'text-ink-red-7')
      })

    cy.get('[role=menuitem]').eq(1).click()

    cy.get('[role=menu]').should('not.exist')
  })

  it('Submenus', () => {
    cy.mount(Dropdown, { props: { options: submenuActions } })

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[role=menu]').should('have.length', 1)

    cy.get('[role="menuitem"][aria-haspopup="menu"]').click()

    cy.get('[role=menu]').should('have.length', 2)
  })

  it('Nested submenus', () => {
    cy.mount(Dropdown, { props: { options: nestedSubmenuActions } })

    cy.get('[aria-haspopup=menu]').click()
    cy.contains('[role="menuitem"]', 'Share').click()
    cy.get('[role=menu]').should('have.length', 2)

    cy.contains('[role="menuitem"]', 'Invite people').click()
    cy.get('[role=menu]').should('have.length', 3)
    cy.contains('[role="menuitem"]', 'Invite by email').should('exist')
  })

  it('keeps custom item slots as the outer menuitem element', () => {
    cy.mount(Dropdown, {
      props: { options: [{ label: 'Edit' }] },
      slots: {
        item: ({ item }) =>
          h('button', { 'data-cy': 'custom-item' }, item.label),
      },
    })

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-cy="custom-item"]').should('have.attr', 'role', 'menuitem')
    cy.get('[data-cy="custom-item"]').click()
    cy.get('[role=menu]').should('not.exist')
  })

  it('keeps slots.item rows as the outer menuitem element', () => {
    cy.mount(Dropdown, {
      props: {
        options: [
          {
            label: 'Archive',
            slots: {
              item: () => h('button', { 'data-cy': 'slots-item' }, 'Archive'),
            },
          },
        ],
      },
    })

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-cy="slots-item"]').should('have.attr', 'role', 'menuitem')
  })

  it('opens on pointer press, not on release', () => {
    cy.mount(Dropdown, { props: { options } })

    cy.get('[aria-haspopup=menu]').trigger('pointerdown', {
      button: 0,
      pointerType: 'mouse',
    })
    cy.get('[role=menu]').should('exist')

    // The click that ends the same press must not toggle the menu back shut.
    // Sent bare, with no fresh pointerdown: a real press releases into exactly
    // one click, while `.click()` would synthesize a whole new press. Pointer
    // clicks carry `detail: 1` (0 marks keyboard/script clicks).
    // `force` because the open modal menu puts `pointer-events: none` on body.
    cy.get('[aria-haspopup=menu]').trigger('pointerup', {
      button: 0,
      force: true,
    })
    cy.get('[aria-haspopup=menu]').trigger('click', { detail: 1, force: true })
    cy.get('[role=menu]').should('exist')
  })

  it('stops swallowing clicks once the opening press ends without one', () => {
    cy.mount(Dropdown, { props: { options } })

    // The press opens the menu and arms the trailing-click swallow…
    cy.get('[aria-haspopup=menu]').trigger('pointerdown', {
      button: 0,
      pointerType: 'mouse',
    })
    cy.get('[role=menu]').should('exist')

    // …but this press ends without a click (released outside the window,
    // canceled). A fresh press+click is an independent gesture and must
    // toggle normally, closing the open menu.
    // `force` because the open modal menu puts `pointer-events: none` on body.
    cy.get('[aria-haspopup=menu]').click({ force: true })
    cy.get('[role=menu]').should('not.exist')
  })

  it('lets a pointerless click through after a canceled press', () => {
    cy.mount(Dropdown, { props: { options } })

    // The press opens the menu and arms the trailing-click swallow…
    cy.get('[aria-haspopup=menu]').trigger('pointerdown', {
      button: 0,
      pointerType: 'mouse',
    })
    cy.get('[role=menu]').should('exist')

    // …but the press ends without a click, and Escape dismisses the menu.
    // Keydown sent bare: `.type()` would click the menu to focus it first,
    // and that pointerdown would (correctly) disarm the swallow.
    cy.get('[role=menu]').trigger('keydown', { key: 'Escape', force: true })
    cy.get('[role=menu]').should('not.exist')

    // A keyboard or assistive-tech activation emits a bare click
    // (`detail: 0`) with no pointerdown: it must reach reka's trigger.
    // Dispatched by hand — cy.trigger() ignores a custom `detail`.
    cy.get('[aria-haspopup=menu]').then(($trigger) => {
      $trigger[0].dispatchEvent(
        new MouseEvent('click', { bubbles: true, detail: 0 }),
      )
    })
    cy.get('[role=menu]').should('exist')
  })

  it('leaves touch presses to the click path', () => {
    cy.mount(Dropdown, { props: { options } })

    cy.get('[aria-haspopup=menu]').trigger('pointerdown', {
      button: 0,
      pointerType: 'touch',
    })
    cy.get('[role=menu]').should('not.exist')

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[role=menu]').should('exist')
  })

  it('Custom Trigger', () => {
    cy.mount(Dropdown, {
      props: { options },
      slots: { default: h('button', {}, 'Trigger') },
    })

    cy.get('[aria-haspopup=menu]').should('have.text', 'Trigger')
  })

  it('exposes open controls and disabled state to the trigger slot', () => {
    let controls: any
    cy.mount(Dropdown, {
      props: { options },
      slots: {
        trigger: (props) => {
          controls = props
          return h('button', { 'data-cy': 'trigger' }, String(props.open))
        },
      },
    })

    cy.get('[data-slot="trigger"]').should('exist')
    cy.then(() => {
      expect(controls.disabled).to.equal(false)
      controls.setOpen(true)
    })
    cy.get('[role=menu]').should('exist')
    cy.then(() => controls.close())
    cy.get('[role=menu]').should('not.exist')
  })

  it('round-trips v-model:open', () => {
    cy.mount(Dropdown, {
      props: {
        options,
        open: true,
        'onUpdate:open': cy.spy().as('updateOpen'),
      },
    })

    cy.get('[role=menu]').should('exist')
    cy.get('body').type('{esc}')
    cy.get('@updateOpen').should('have.been.calledWith', false)
  })

  it('disables the trigger via button.disabled', () => {
    cy.mount(Dropdown, {
      props: { options, button: { label: 'Options', disabled: true } },
    })

    cy.get('[aria-haspopup=menu]').should('be.disabled')
    cy.get('[aria-haspopup=menu]').click({ force: true })
    cy.get('[role=menu]').should('not.exist')
  })

  it('disabled items do not fire onClick and are skipped by the keyboard', () => {
    const onClick = cy.spy().as('onClick')
    cy.mount(Dropdown, {
      props: {
        options: [
          { label: 'Enabled', onClick: () => {} },
          { label: 'Disabled', disabled: true, onClick },
        ],
      },
    })

    cy.get('[aria-haspopup=menu]').click()
    cy.contains('[role=menuitem]', 'Disabled').should(
      'have.attr',
      'data-disabled',
    )
    cy.contains('[role=menuitem]', 'Disabled').click({ force: true })
    cy.get('@onClick').should('not.have.been.called')

    // Arrow navigation wraps over the disabled item back to the enabled one.
    cy.get('[role=menu]').type('{downarrow}')
    cy.contains('[role=menuitem]', 'Enabled').should(
      'have.attr',
      'data-highlighted',
    )
    cy.get('[role=menu]').type('{downarrow}')
    cy.contains('[role=menuitem]', 'Enabled').should(
      'have.attr',
      'data-highlighted',
    )
  })

  it('supports arrow keys, Enter, and Escape', () => {
    const onClick = cy.spy().as('onClick')
    cy.mount(Dropdown, {
      props: {
        options: [
          { label: 'Edit', onClick: () => {} },
          { label: 'Delete', onClick },
        ],
      },
    })

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[role=menu]').type('{downarrow}{downarrow}')
    cy.contains('[role=menuitem]', 'Delete').should(
      'have.attr',
      'data-highlighted',
    )
    cy.focused().type('{enter}')
    cy.get('@onClick').should('have.been.called')
    cy.get('[role=menu]').should('not.exist')

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[role=menu]').type('{esc}')
    cy.get('[role=menu]').should('not.exist')
  })

  it('renders group labels, and #group-label overrides them', () => {
    const grouped = [{ group: 'Edit', options: [{ label: 'Rename' }] }]
    cy.mount(Dropdown, { props: { options: grouped } })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-slot=group-label]').should('contain.text', 'Edit')

    cy.mount(Dropdown, {
      props: { options: grouped },
      slots: {
        'group-label': ({ group }) =>
          h('span', { 'data-cy': 'group-label' }, group.group.toUpperCase()),
      },
    })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-cy=group-label]').should('have.text', 'EDIT')
  })

  it('renders the empty state, and #empty replaces it', () => {
    cy.mount(Dropdown, {
      props: { options: [{ label: 'Hidden', condition: () => false }] },
    })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-slot=empty]').should('contain.text', 'No options')

    cy.mount(Dropdown, {
      props: { options: [] },
      slots: { empty: () => h('span', {}, 'Nothing here') },
    })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-slot=empty]').should('contain.text', 'Nothing here')
  })

  it('lets a custom suffix replace the built-in switch and chevron', () => {
    // The suffix region holds one thing. A suffix that renders something owns
    // it; a suffix that renders nothing hands it back to the shell.
    const suffixOptions = [
      { label: 'Notifications', switch: true, switchValue: true },
      { label: 'Share', submenu: [{ label: 'Copy link' }] },
    ]
    const suffix = () => h('span', { 'data-cy': 'suffix' }, 'S')

    // A nonempty template #item-suffix replaces both built-in controls.
    cy.mount(Dropdown, {
      props: { options: suffixOptions },
      slots: { 'item-suffix': suffix },
    })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-slot="item-suffix"] [data-cy="suffix"]').should(
      'have.length',
      2,
    )
    cy.get('[role=switch]').should('not.exist')
    cy.get('.lucide-chevron-right').should('not.exist')

    // A nonempty item.slots.suffix does the same with no template slot bound.
    cy.mount(Dropdown, {
      props: {
        options: suffixOptions.map((option) => ({
          ...option,
          slots: { suffix },
        })),
      },
    })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-slot="item-suffix"] [data-cy="suffix"]').should(
      'have.length',
      2,
    )
    cy.get('[role=switch]').should('not.exist')
    cy.get('.lucide-chevron-right').should('not.exist')

    // Both suffixes render nothing, so the switch and the chevron come back.
    cy.mount(Dropdown, {
      props: {
        options: suffixOptions.map((option) => ({
          ...option,
          slots: { suffix: () => null },
        })),
      },
      slots: { 'item-suffix': () => null },
    })
    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-cy="suffix"]').should('not.exist')
    cy.get('[role=switch]').should('exist')
    cy.get('[data-slot="item-suffix"] .lucide-chevron-right').should('exist')
  })

  it('does not render the removed { group, items } shape', () => {
    cy.mount(Dropdown, {
      props: {
        options: [{ group: 'Edit', items: [{ label: 'Rename' }] }] as any,
      },
    })

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[role=menuitem]').should('not.exist')
    cy.get('[data-slot=empty]').should('exist')
  })

  it('scrolls a menu taller than the screen so its last item can be selected', () => {
    const onClick = cy.stub().as('onClick')
    const longOptions = Array.from({ length: 30 }, (_, i) => ({
      label: i === 29 ? 'Last item' : `Item ${i + 1}`,
      onClick: i === 29 ? onClick : undefined,
    }))
    cy.viewport(500, 300)
    cy.mount(Dropdown, { props: { options: longOptions } })

    cy.get('[aria-haspopup=menu]').click()
    cy.get('[data-slot=content]').should(($el) => {
      expect($el[0].getBoundingClientRect().bottom).to.be.at.most(300)
      expect($el[0].scrollHeight).to.be.greaterThan($el[0].clientHeight)
    })
    cy.contains('[role=menuitem]', 'Last item').scrollIntoView().click()
    cy.get('@onClick').should('have.been.calledOnce')
  })

  describe('switch items', () => {
    const row = (label: string) => cy.contains('[role=menuitemcheckbox]', label)
    const open = () => cy.get('[aria-haspopup=menu]').click()
    const press = (keys: string) => cy.focused().type(keys)
    const shouldFocus = (label: string) =>
      cy.contains('[role^=menuitem]', label).should('be.focused')

    // A mouse press at the centre of the switch. It goes to whatever element
    // the browser finds there, as a real press does.
    const clickSwitchOf = (label: string) =>
      row(label).then(($row) => {
        const box = $row[0].getBoundingClientRect()
        const control = $row.find('[role=switch]')[0].getBoundingClientRect()
        cy.wrap($row).click(
          control.left + control.width / 2 - box.left,
          control.top + control.height / 2 - box.top,
        )
      })

    // An app that stores the value `onClick` hands it.
    function mountToggle(
      item: Record<string, unknown> = {},
      { before = [], after = [], slots = {} }: Record<string, any> = {},
    ) {
      const value = ref(false)
      const onClick = cy.stub().as('onClick')
      onClick.callsFake((next: boolean) => (value.value = next))
      cy.mount(
        defineComponent(
          () => () =>
            h(
              Dropdown,
              {
                options: [
                  ...before,
                  {
                    label: 'Wrap lines',
                    switch: true,
                    switchValue: value.value,
                    onClick,
                    ...item,
                  },
                  ...after,
                ],
              },
              slots,
            ),
        ),
      )
      open()
      cy.get('[role=menu]').should('exist')
    }

    const shouldHaveCalls = (...values: boolean[]) =>
      cy
        .get('@onClick')
        .should((stub: any) =>
          expect(stub.args).to.deep.equal(values.map((value) => [value])),
        )

    it('exposes one checkbox menu item, with no second control inside it', () => {
      mountToggle()
      row('Wrap lines').should('have.attr', 'aria-checked', 'false')
      row('Wrap lines').find('[role=switch]').should('have.attr', 'inert')
      row('Wrap lines').click()
      row('Wrap lines').should('have.attr', 'aria-checked', 'true')
      row('Wrap lines')
        .find('[role=switch]')
        .should('have.attr', 'aria-checked', 'true')
    })

    it('takes the arrow keys in order, between other items', () => {
      mountToggle(
        {},
        { before: [{ label: 'First' }], after: [{ label: 'Last' }] },
      )
      cy.get('[role=menu]').type('{downarrow}')
      shouldFocus('First')
      press('{downarrow}')
      shouldFocus('Wrap lines')
      row('Wrap lines').should('have.attr', 'data-highlighted')
      press('{downarrow}')
      shouldFocus('Last')
      press('{uparrow}')
      shouldFocus('Wrap lines')
    })

    it('toggles with Enter and Space, and keeps the menu open and the focus', () => {
      mountToggle({}, { before: [{ label: 'Action' }] })
      cy.get('[role=menu]').type('{downarrow}')
      press('{downarrow}')
      press('{enter}')
      shouldHaveCalls(true)
      row('Wrap lines').should('have.attr', 'aria-checked', 'true')
      press(' ')
      shouldHaveCalls(true, false)
      row('Wrap lines').should('have.attr', 'aria-checked', 'false')
      press('{enter}')
      shouldHaveCalls(true, false, true)
      cy.get('[role=menu]').should('exist')
      shouldFocus('Wrap lines')

      // A plain item in the same menu still closes it.
      press('{uparrow}')
      press('{enter}')
      cy.get('[role=menu]').should('not.exist')
    })

    it('fires once per click, on the switch and on the rest of the row', () => {
      mountToggle()
      clickSwitchOf('Wrap lines')
      shouldHaveCalls(true)
      clickSwitchOf('Wrap lines')
      shouldHaveCalls(true, false)
      cy.contains('[data-slot=item-label]', 'Wrap lines').click()
      shouldHaveCalls(true, false, true)
      cy.get('[role=menu]').should('exist')
    })

    it('shows the value of the app when the app does not store the new one', () => {
      mountToggle({ switchValue: undefined })
      row('Wrap lines').click()
      row('Wrap lines').click()
      shouldHaveCalls(true, true)
      row('Wrap lines').should('have.attr', 'aria-checked', 'false')
      row('Wrap lines')
        .find('[role=switch]')
        .should('have.attr', 'aria-checked', 'false')
    })

    it('is found by typing its label', () => {
      mountToggle({}, { before: [{ label: 'Action' }] })
      cy.get('[role=menu]').type('wr')
      shouldFocus('Wrap lines')
    })

    it('is skipped and does not toggle when disabled', () => {
      mountToggle(
        { disabled: true },
        { before: [{ label: 'First' }], after: [{ label: 'Last' }] },
      )
      row('Wrap lines').should('have.attr', 'aria-disabled', 'true')
      cy.get('[role=menu]').type('{downarrow}')
      press('{downarrow}')
      shouldFocus('Last')
      row('Wrap lines').click({ force: true })
      row('Wrap lines').trigger('keydown', { key: 'Enter', force: true })
      cy.get('@onClick').should('not.have.been.called')
      cy.get('[role=menu]').should('exist')
    })

    it('does not look like a selected row when it is on', () => {
      cy.mount(Dropdown, {
        props: {
          options: [
            { label: 'Off', switch: true, switchValue: false },
            { label: 'On', switch: true, switchValue: true },
          ],
        },
      })
      open()
      row('Off').should('have.css', 'background-color', 'rgba(0, 0, 0, 0)')
      row('On').should('have.css', 'background-color', 'rgba(0, 0, 0, 0)')
    })

    it('toggles in a submenu, and keeps both menus open', () => {
      const onClick = cy.stub().as('onClick')
      cy.mount(Dropdown, {
        props: {
          options: [
            {
              label: 'View',
              submenu: [
                { label: 'Zoom in' },
                { label: 'Wrap lines', switch: true, onClick },
              ],
            },
          ],
        },
      })
      open()
      cy.get('[role=menu]').type('{downarrow}')
      press('{rightarrow}')
      shouldFocus('Zoom in')
      press('{downarrow}')
      shouldFocus('Wrap lines')
      press('{enter}')
      shouldHaveCalls(true)
      cy.get('[role=menu]').should('have.length', 2)
    })

    it('toggles once when a custom suffix holds its own Switch', () => {
      mountToggle({
        slots: {
          suffix: ({ item }: any) =>
            h(Switch, {
              modelValue: item.switchValue,
              'onUpdate:modelValue': item.onClick,
            }),
        },
      })
      cy.get('[role=menu]').find('[role=switch]').click()
      shouldHaveCalls(true)
      // The press left focus on that Switch. Its keys toggle it once too.
      press('{enter}')
      shouldHaveCalls(true, false)
      cy.contains('[data-slot=item-label]', 'Wrap lines').click()
      shouldHaveCalls(true, false, true)
      row('Wrap lines').focus()
      press('{enter}')
      shouldHaveCalls(true, false, true, false)
    })

    it('toggles once when a custom suffix holds a focusable element', () => {
      mountToggle({
        slots: {
          suffix: ({ item }: any) =>
            h('div', {
              role: 'switch',
              tabindex: 0,
              style: 'width: 20px; height: 20px',
              onClick: () => item.onClick(!item.switchValue),
            }),
        },
      })
      cy.get('[role=menu]').find('[role=switch]').click()
      shouldHaveCalls(true)
    })

    it('toggles once when a script clicks the built-in switch', () => {
      mountToggle()
      cy.get('[role=menu]')
        .find('[role=switch]')
        .then(($switch) => $switch[0].click())
      shouldHaveCalls(true)
    })

    it('toggles from the row when a custom suffix is only text', () => {
      mountToggle(
        {},
        {
          slots: { 'item-suffix': () => h('span', { 'data-cy': 'hint' }, 'S') },
        },
      )
      cy.get('[data-cy=hint]').click()
      shouldHaveCalls(true)
      cy.get('[role=menu]').should('exist')
    })
  })
})
