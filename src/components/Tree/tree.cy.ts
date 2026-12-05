import Tree from './Tree.vue'
import { createBlock, defineComponent, h, openBlock, ref, withCtx } from 'vue'
import type { DropInfo, TreeExposed, TreeNode } from './types'
import { _resetWarnDeprecated } from '../../utils/warnDeprecated'

// Fresh data per test. The tree never writes to these objects; a few tests
// assert exactly that.
function makeNodes(): TreeNode[] {
  return [
    {
      id: 'root',
      label: 'Root',
      children: [
        {
          id: 'a',
          label: 'Node A',
          children: [{ id: 'a-1', label: 'Node A-1' }],
        },
        { id: 'b', label: 'Node B' },
      ],
    },
  ]
}

describe('Tree', () => {
  // `warned` in warnDeprecated.ts is module-level, so a warning tripped by one
  // test would silence the next.
  beforeEach(() => {
    _resetWarnDeprecated()
  })

  it('renders only the roots when no key is expanded', () => {
    cy.mount(Tree, { props: { nodes: makeNodes(), nodeKey: 'id' } })
    cy.contains('Root').should('exist')
    cy.contains('Node A').should('not.exist')
  })

  it('opens exactly the nodes named in v-model:expanded', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root'] },
    })
    cy.contains('Node A').should('exist')
    cy.contains('Node B').should('exist')
    cy.contains('Node A-1').should('not.exist')
  })

  it('follows the model when the caller changes the keys', () => {
    const keys = ref<string[]>([])
    cy.mount({
      render: () =>
        h(Tree, { nodes: makeNodes(), nodeKey: 'id', expanded: keys.value }),
    })
    cy.contains('Node A').should('not.exist')
    cy.then(() => {
      keys.value = ['root', 'a']
    })
    cy.contains('Node A-1').should('exist')
  })

  it('opens a key whose children arrive later', () => {
    const data = ref<TreeNode[]>([])
    cy.mount({
      render: () =>
        h(Tree, { nodes: data.value, nodeKey: 'id', expanded: ['root', 'a'] }),
    })
    cy.contains('Node A').should('not.exist')
    cy.then(() => {
      data.value = makeNodes()
    })
    cy.contains('Node A').should('exist')
    cy.contains('Node A-1').should('exist')
  })

  it('emits a fresh array on toggle and leaves the nodes untouched', () => {
    const nodes = makeNodes()
    const keys = ['root']
    const onUpdate = cy.stub().as('update')
    cy.mount(Tree, {
      props: {
        nodes,
        nodeKey: 'id',
        expanded: keys,
        'onUpdate:expanded': onUpdate,
      },
    })
    cy.contains('[data-slot="row"]', 'Node A').click()
    cy.get('@update').should('have.been.calledWith', ['root', 'a'])
    cy.get('@update').then((stub: any) => {
      // A new array, so a shallow watcher on the caller's state fires.
      expect(stub.firstCall.args[0]).to.not.equal(keys)
      expect(keys).to.deep.eq(['root'])
      // And nothing was written onto the caller's node objects.
      expect(Object.keys(nodes[0])).to.deep.eq(['id', 'label', 'children'])
      expect(Object.keys((nodes[0].children as TreeNode[])[0])).to.deep.eq([
        'id',
        'label',
        'children',
      ])
    })
  })

  it('toggles via the chevron', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root'] },
    })
    cy.contains('Node A').should('exist')
    cy.get('[data-slot="toggle"]').first().click()
    cy.contains('Node A').should('not.exist')
    cy.get('[data-slot="toggle"]').first().click()
    cy.contains('Node A').should('exist')
  })

  it('toggles expansion by clicking the row', () => {
    const onActivate = cy.stub().as('activate')
    cy.mount(Tree, {
      props: {
        nodes: makeNodes(),
        nodeKey: 'id',
        expanded: ['root'],
        onActivate,
      },
    })
    cy.contains('Node A').should('exist')
    cy.contains('[data-slot="row"]', 'Root').click()
    cy.contains('Node A').should('not.exist')
    cy.contains('[data-slot="row"]', 'Root').click()
    cy.contains('Node A').should('exist')
    cy.get('@activate').should('not.have.been.called')
  })

  // Issue #1345: a leaf row has no open state, so its click is its action.
  it('emits activate when a leaf row is clicked', () => {
    const nodes = makeNodes()
    const leaf = (nodes[0].children as TreeNode[])[1]
    const onActivate = cy.stub().as('activate')
    cy.mount(Tree, {
      props: { nodes, nodeKey: 'id', expanded: ['root'], onActivate },
    })
    cy.contains('[data-slot="row"]', 'Node B').click()
    cy.get('@activate').should('have.been.calledOnceWithExactly', leaf)
  })

  it('keeps every key when calls stack up under a bound v-model', () => {
    // A bound model round-trips through the parent, so the prop lags a render.
    // Consecutive calls must still accumulate rather than overwrite.
    const keys = ref<string[]>([])
    const tree = ref<TreeExposed | null>(null)
    const Parent = defineComponent({
      setup: () => () =>
        h(Tree, {
          ref: tree,
          nodes: makeNodes(),
          nodeKey: 'id',
          expanded: keys.value,
          'onUpdate:expanded': (value: string[]) => (keys.value = value),
        }),
    })
    cy.mount(Parent)
    cy.then(() => {
      tree.value!.expand('root')
      tree.value!.expand('a')
    })
    cy.then(() => expect(keys.value).to.deep.eq(['root', 'a']))
    cy.contains('Node A-1').should('exist')
  })

  it('expandAll keeps keys whose children have not loaded', () => {
    const tree = ref<TreeExposed | null>(null)
    const keys = ref<string[]>(['lazy'])
    const data = ref<TreeNode[]>([{ id: 'lazy', label: 'Lazy' }])
    cy.mount({
      render: () =>
        h(Tree, {
          ref: tree,
          nodes: data.value,
          nodeKey: 'id',
          expanded: keys.value,
          'onUpdate:expanded': (value: string[]) => (keys.value = value),
        }),
    })
    cy.then(() => tree.value!.expandAll())
    // `lazy` has no children yet, so expandAll cannot see it — it must survive.
    cy.then(() => expect(keys.value).to.include('lazy'))
    cy.then(() => {
      data.value = [
        {
          id: 'lazy',
          label: 'Lazy',
          children: [{ id: 'late', label: 'Late' }],
        },
      ]
    })
    cy.contains('Late').should('exist')
  })

  it('warns instead of throwing on the removed boolean model', () => {
    cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'))
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: true as any },
    })
    cy.contains('Root').should('exist')
    cy.contains('Node A').should('not.exist')
    cy.get('@warn').should(
      'have.been.calledWithMatch',
      /boolean `v-model:expanded`/,
    )
  })

  it('warns on the removed per-node expanded field', () => {
    cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'))
    const nodes = makeNodes()
    nodes[0].expanded = true
    cy.mount(Tree, { props: { nodes, nodeKey: 'id', expanded: ['root'] } })
    cy.contains('Node A').should('exist')
    cy.get('@warn').should(
      'have.been.calledWithMatch',
      /carries an `expanded` field/,
    )
  })

  it('warns when a late-arriving child carries the removed field', () => {
    cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'))
    const data = ref<TreeNode[]>([{ id: 'root', label: 'Root' }])
    cy.mount({
      render: () =>
        h(Tree, { nodes: data.value, nodeKey: 'id', expanded: ['root'] }),
    })
    cy.get('@warn').should('not.have.been.called')
    cy.then(() => {
      // Assigned in place, so `roots` keeps its identity — only a deep watch
      // sees it. This is the lazy-load path.
      data.value[0].children = [{ id: 'late', label: 'Late', expanded: true }]
    })
    cy.contains('Late').should('exist')
    cy.get('@warn').should(
      'have.been.calledWithMatch',
      /carries an `expanded` field/,
    )
  })

  it('warns about the removed field on a node that never renders', () => {
    cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'))
    const nodes = makeNodes()
    ;(nodes[0].children as TreeNode[])[0].expanded = false
    // Nothing is expanded, so only Root renders — the mount walk has to reach
    // the rest anyway. This is the shut tree a beta caller actually sees.
    cy.mount(Tree, { props: { nodes, nodeKey: 'id' } })
    cy.contains('Node A').should('not.exist')
    cy.get('@warn').should(
      'have.been.calledWithMatch',
      /carries an `expanded` field/,
    )
  })

  it('warns when the tree loads its nodes after mount', () => {
    cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'))
    const data = ref<TreeNode[]>([])
    cy.mount({
      render: () => h(Tree, { nodes: data.value, nodeKey: 'id' }),
    })
    cy.get('@warn').should('not.have.been.called')
    cy.then(() => {
      const nodes = makeNodes()
      ;(nodes[0].children as TreeNode[])[0].expanded = true
      data.value = nodes
    })
    // Nothing is expanded, so the node carrying the field never renders.
    cy.contains('Root').should('exist')
    cy.contains('Node A').should('not.exist')
    cy.get('@warn').should(
      'have.been.calledWithMatch',
      /carries an `expanded` field/,
    )
  })

  it('stays quiet when expandAll or collapseAll change nothing', () => {
    const tree = ref<TreeExposed | null>(null)
    const keys = ref<string[]>(['root', 'a'])
    const onUpdate = cy.stub().as('update')
    cy.mount({
      render: () =>
        h(Tree, {
          ref: tree,
          nodes: makeNodes(),
          nodeKey: 'id',
          expanded: keys.value,
          'onUpdate:expanded': (value: string[]) => {
            keys.value = value
            onUpdate(value)
          },
        }),
    })
    // `root` and `a` are the only collapsible nodes, so both are already open.
    cy.then(() => tree.value!.expandAll())
    cy.then(() => tree.value!.collapseAll())
    cy.then(() => tree.value!.collapseAll())
    cy.get('@update').should('have.been.calledOnce')
    cy.get('@update').should('have.been.calledWith', [])
  })

  it('expands and collapses everything through the exposed methods', () => {
    const tree = ref<TreeExposed | null>(null)
    cy.mount({
      render: () => h(Tree, { ref: tree, nodes: makeNodes(), nodeKey: 'id' }),
    })
    cy.contains('Node A').should('not.exist')
    cy.then(() => tree.value!.expandAll())
    cy.contains('Node A-1').should('exist')
    cy.then(() => tree.value!.collapseAll())
    cy.contains('Node A').should('not.exist')
    cy.then(() => tree.value!.expand('root'))
    cy.contains('Node A').should('exist')
    cy.contains('Node A-1').should('not.exist')
    cy.then(() => tree.value!.toggle('root'))
    cy.contains('Node A').should('not.exist')
  })

  it('exposes ARIA tree semantics', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root', 'a'] },
    })
    cy.get('[role="tree"]').should('exist')
    cy.get('[role="treeitem"]').should('have.length', 4)
    cy.contains('[role="treeitem"]', 'Root')
      .should('have.attr', 'aria-expanded', 'true')
      .and('have.attr', 'aria-level', '1')
    cy.contains('[role="treeitem"]', 'Node A-1').should(
      'have.attr',
      'aria-level',
      '3',
    )
  })

  it('navigates with the keyboard', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root', 'a'] },
    })
    // Root is the only tabbable item initially.
    cy.get('[role="treeitem"]').first().focus()
    cy.focused().should('contain', 'Root')
    // Root and Node A are open; Down steps into the first child.
    cy.focused().trigger('keydown', { key: 'ArrowDown' })
    cy.focused().should('contain', 'Node A')
    // Left collapses the expanded node, Left again steps to the parent.
    cy.focused().trigger('keydown', { key: 'ArrowLeft' }) // collapse A
    cy.focused().trigger('keydown', { key: 'ArrowLeft' }) // -> Root
    cy.focused().should('contain', 'Root')
  })

  for (const theme of ['light', 'dark']) {
    it(`outlines only the keyboard-focused row in ${theme} mode`, () => {
      cy.mount({
        render: () =>
          h(
            'div',
            { 'data-theme': theme },
            [
              // The global focus ring, to compare the row's outline with.
              h('span', {
                id: 'ring',
                style: 'outline: var(--focus-outline-default)',
              }),
              h(Tree, {
                nodes: makeNodes(),
                nodeKey: 'id',
                expanded: ['root', 'a'],
              }),
              h('button', 'After tree'),
            ],
          ),
      })
      cy.press(Cypress.Keyboard.Keys.TAB)
      for (const [key, label] of [
        [null, 'Root'],
        ['ArrowDown', 'Node A'],
        ['ArrowDown', 'Node A-1'],
        ['ArrowUp', 'Node A'],
      ]) {
        if (key) cy.focused().trigger('keydown', { key })
        cy.focused()
          .should('have.attr', 'role', 'treeitem')
          .and(($el) => expect($el[0].matches(':focus-visible')).to.be.true)
          .and('have.css', 'outline-style', 'none')
        cy.focused().children('[data-slot="row"]').should('have.text', label)
        cy.get('[data-slot="row"]').should(($rows) => {
          for (const row of $rows) {
            const view = row.ownerDocument.defaultView!
            const style = view.getComputedStyle(row)
            const ring = view.getComputedStyle(
              row.ownerDocument.getElementById('ring')!,
            )
            if (row.parentElement === row.ownerDocument.activeElement) {
              expect(style.outlineStyle).to.eq('solid')
              expect(style.outlineWidth).to.eq(ring.outlineWidth)
              expect(style.outlineOffset).to.eq('-1px')
              expect(style.outlineColor).to.eq(ring.outlineColor)
            } else {
              expect(style.outlineStyle).to.eq('none')
            }
          }
        })
      }
      cy.press(Cypress.Keyboard.Keys.TAB)
      cy.focused().should('have.text', 'After tree')
      cy.get('[data-slot="row"]').each(($row) => {
        cy.wrap($row).should('have.css', 'outline-style', 'none')
      })
    })
  }

  it('outlines the outer row with a custom item slot only for keyboard focus', () => {
    cy.mount({
      render: () =>
        h('div', [
          h(
            Tree,
            { nodes: makeNodes(), nodeKey: 'id' },
            { item: ({ node }: any) => h('span', node.label) },
          ),
          h('button', 'After tree'),
        ]),
    })
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused().should(($el) =>
      expect($el[0].matches(':focus-visible')).to.be.true,
    )
    cy.focused()
      .children('[data-slot="row"]')
      .should('have.text', 'Root')
      .and('have.css', 'outline-style', 'solid')
      .and('have.css', 'outline-width', '2px')
    // A native pointer event resets the browser's keyboard focus modality.
    cy.contains('button', 'After tree').then(async ($button) => {
      const frame = window.top!.document.querySelector('iframe.aut-iframe')!
      const frameRect = frame.getBoundingClientRect()
      const scale = frameRect.width / frame.clientWidth
      const rect = $button[0].getBoundingClientRect()
      for (const type of ['mousePressed', 'mouseReleased']) {
        await Cypress.automation('remote:debugger:protocol', {
          command: 'Input.dispatchMouseEvent',
          params: {
            type,
            x: frameRect.left + (rect.left + rect.width / 2) * scale,
            y: frameRect.top + (rect.top + rect.height / 2) * scale,
            button: 'left',
            clickCount: 1,
          },
        })
      }
    })
    cy.get('[data-slot="row"]').click()
    cy.get('[role="treeitem"]')
      .first()
      .focus()
      .should(($el) => expect($el[0].matches(':focus-visible')).to.be.false)
    cy.get('[data-slot="row"]')
      .first()
      .should('have.css', 'outline-style', 'none')
  })

  describe('RTL keyboard navigation', () => {
    afterEach(() => {
      cy.document().then((doc) => {
        doc.documentElement.dir = ''
      })
    })

    it('expands with ArrowLeft and collapses with ArrowRight', () => {
      cy.document().then((doc) => {
        doc.documentElement.dir = 'rtl'
      })
      cy.mount(Tree, { props: { nodes: makeNodes(), nodeKey: 'id' } })
      cy.get('[role="treeitem"]').first().focus()
      cy.focused().should('have.attr', 'aria-expanded', 'false')

      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().should('have.attr', 'aria-expanded', 'false')
      cy.contains('Node A').should('not.exist')

      cy.focused().trigger('keydown', { key: 'ArrowLeft' })
      cy.focused().should('have.attr', 'aria-expanded', 'true')
      cy.contains('Node A').should('exist')

      cy.focused().trigger('keydown', { key: 'ArrowRight' })
      cy.focused().should('have.attr', 'aria-expanded', 'false')
      cy.contains('Node A').should('not.exist')
    })
  })

  it('toggles expansion with Enter/Space', () => {
    const onActivate = cy.stub().as('activate')
    cy.mount(Tree, {
      props: {
        nodes: makeNodes(),
        nodeKey: 'id',
        expanded: ['root'],
        onActivate,
      },
    })
    cy.get('[role="treeitem"]').first().focus()
    cy.focused().should('contain', 'Root')
    // `force` dispatches on the treeitem itself, as a real keypress does;
    // without it, `trigger` targets whatever child sits at the row's centre,
    // and Enter/Space only act when the treeitem is the target.
    cy.focused().trigger('keydown', { key: 'Enter', force: true })
    cy.contains('Node A').should('not.exist')
    cy.focused().trigger('keydown', { key: 'Enter', force: true })
    cy.contains('Node A').should('exist')
    cy.get('@activate').should('not.have.been.called')
  })

  it('emits activate with Enter/Space on a leaf', () => {
    const nodes = makeNodes()
    const leaf = (nodes[0].children as TreeNode[])[1]
    const onActivate = cy.stub().as('activate')
    cy.mount(Tree, {
      props: { nodes, nodeKey: 'id', expanded: ['root'], onActivate },
    })
    cy.contains('[role="treeitem"]', 'Node B').focus()
    cy.focused().should('contain', 'Node B')
    cy.focused().trigger('keydown', {
      key: 'Enter',
      force: true,
      ctrlKey: true,
    })
    cy.focused().trigger('keydown', {
      key: 'Enter',
      force: true,
      metaKey: true,
    })
    cy.focused().trigger('keydown', { key: 'Enter', force: true, altKey: true })
    cy.get('@activate').should('not.have.been.called')
    cy.focused().trigger('keydown', { key: 'Enter', force: true })
    cy.focused().trigger('keydown', { key: ' ', force: true })
    cy.get('@activate').should('have.been.calledTwice')
    cy.get('@activate').should('have.been.always.calledWithExactly', leaf)
  })

  it('does not emit activate on a leaf click or key when disabled', () => {
    const onActivate = cy.stub().as('activate')
    cy.mount(Tree, {
      props: {
        nodes: makeNodes(),
        nodeKey: 'id',
        expanded: ['root'],
        disabled: true,
        onActivate,
      },
    })
    cy.contains('[data-slot="row"]', 'Node B').click()
    cy.contains('[role="treeitem"]', 'Node B').focus()
    cy.focused().trigger('keydown', { key: 'Enter', force: true })
    cy.focused().trigger('keydown', { key: ' ', force: true })
    cy.get('@activate').should('not.have.been.called')
  })

  // Keyboard events from controls inside a row bubble up to the tree root.
  it('leaves Enter/Space to a control inside a row', () => {
    const onActivate = cy.stub().as('activate')
    cy.mount(Tree, {
      props: {
        nodes: makeNodes(),
        nodeKey: 'id',
        expanded: ['root'],
        onActivate,
      },
      slots: {
        'item-suffix': ({ node }: any) =>
          h('button', { type: 'button', 'data-cy': `btn-${node.id}` }, '…'),
      },
    })
    // A leaf row focused last: the tree must not activate it.
    cy.contains('[role="treeitem"]', 'Node B').focus()
    cy.get('[data-cy="btn-b"]').focus()
    cy.focused().trigger('keydown', { key: 'Enter' })
    cy.focused().trigger('keydown', { key: ' ' })
    cy.get('@activate').should('not.have.been.called')
    // A group row focused last: the tree must not close it.
    cy.get('[role="treeitem"]').first().focus()
    cy.get('[data-cy="btn-b"]').focus()
    cy.focused().trigger('keydown', { key: 'Enter' })
    cy.focused().trigger('keydown', { key: ' ' })
    cy.contains('Node A').should('exist')
  })

  it('lets the browser keep modified arrow keys', () => {
    cy.mount(Tree, { props: { nodes: makeNodes(), nodeKey: 'id' } })
    cy.get('[role="treeitem"]').first().focus()
    cy.focused().should('contain', 'Root')
    // A modified key must not preventDefault — the tree focus must not move
    // (the browser would handle Alt/Cmd+Arrow, Ctrl+Home/End itself).
    cy.focused().trigger('keydown', { key: 'ArrowDown', altKey: true })
    cy.focused().should('contain', 'Root')
    cy.focused().trigger('keydown', { key: 'ArrowDown', metaKey: true })
    cy.focused().should('contain', 'Root')
    // Ctrl+End, not Ctrl+Home: focus starts on the first row, so an unguarded
    // Home would land back on Root and the assertion could never fail.
    cy.focused().trigger('keydown', { key: 'End', ctrlKey: true })
    cy.focused().should('contain', 'Root')
  })

  it('renders custom item-label and item-prefix/item-suffix slots', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root', 'a'] },
      slots: {
        'item-label': ({ node }: any) =>
          h('span', { 'data-cy': `label-${node.id}` }, `label-${node.label}`),
        'item-suffix': ({ node }: any) =>
          h('span', { 'data-cy': `suffix-${node.id}` }, '★'),
      },
    })
    cy.get('[data-cy="label-root"]').should('exist')
    cy.get('[data-cy="suffix-a"]').should('exist')
  })

  it('replaces the whole row with an #item slot', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root'] },
      slots: {
        item: ({ node }: any) => h('span', { 'data-cy': `item-${node.id}` }),
      },
    })
    cy.get('[data-cy="item-b"]').should('exist')
    cy.get('[data-slot="toggle"]').should('not.exist')
    cy.get('[data-slot="row"]')
      .first()
      .should('not.have.class', 'hover:bg-surface-gray-2')
  })

  it('redraws only the rows whose state changed', () => {
    const keys = ref<string[]>(['root'])
    const renders: Record<string, number> = {}
    const nodes = makeNodes()
    // Written as a compiled template, since only compiled slots are stable.
    cy.mount({
      render: () => (
        openBlock(),
        createBlock(
          Tree,
          { nodes, nodeKey: 'id', expanded: keys.value },
          {
            'item-label': withCtx(({ node }: any) => {
              renders[node.id] = (renders[node.id] ?? 0) + 1
              return [h('span', node.label)]
            }),
            _: 1,
          },
          8,
          ['expanded'],
        )
      ),
    })
    cy.contains('Node B').should('exist')
    cy.then(() => {
      expect(renders.b, 'after mount').to.eq(1)
      keys.value = ['root', 'a']
    })
    cy.contains('Node A-1').should('exist')
    cy.then(() => expect(renders.b, 'after toggle').to.eq(1))
  })

  it('forwards class and style to the tree element', () => {
    cy.mount(Tree, {
      props: {
        nodes: makeNodes(),
        nodeKey: 'id',
        class: 'my-tree',
        style: '--tree-indent: 40px',
      },
    })
    cy.get('[role="tree"]')
      .should('have.class', 'my-tree')
      .and('have.css', 'padding', '0px')
    cy.get('[role="tree"]').then(($el) => {
      expect($el[0].style.getPropertyValue('--tree-indent')).to.eq('40px')
    })
  })

  it('indents nested groups', () => {
    cy.mount(Tree, {
      props: { nodes: makeNodes(), nodeKey: 'id', expanded: ['root', 'a'] },
    })
    cy.get('[role="group"]')
      .first()
      .should(($ul) => {
        expect(parseFloat($ul.css('padding-left'))).to.be.greaterThan(0)
      })
  })

  it('freezes expand/collapse and drag when disabled', () => {
    const tree = ref<TreeExposed | null>(null)
    cy.mount({
      render: () =>
        h(Tree, {
          ref: tree,
          nodes: makeNodes(),
          nodeKey: 'id',
          expanded: ['root'],
          disabled: true,
          draggable: true,
        }),
    })
    cy.contains('Node A').should('exist')
    cy.get('[data-slot="toggle"]').first().click()
    cy.contains('Node A').should('exist') // click had no effect
    // `disabled` freezes interaction, not the imperative API.
    cy.then(() => tree.value!.expand('a'))
    cy.contains('Node A-1').should('exist')
    cy.then(() => tree.value!.collapseAll())
    cy.contains('Node A').should('not.exist')
    cy.contains('[role="treeitem"]', 'Root').should(
      'have.attr',
      'data-disabled',
    )
    cy.get('[data-slot="row"]')
      .first()
      .should('have.attr', 'draggable', 'false')
  })

  it('renders connector guides', () => {
    cy.mount(Tree, {
      props: {
        nodes: makeNodes(),
        nodeKey: 'id',
        expanded: ['root', 'a'],
        guides: 'connectors',
      },
    })
    cy.get('[role="tree"]').should('have.attr', 'data-guides', 'connectors')
    cy.get('[role="group"]').should('exist')
  })

  describe('drag and drop', () => {
    function dndProps(onDragEnd: (info: DropInfo | null) => void, extra = {}) {
      return {
        nodes: makeNodes(),
        nodeKey: 'id',
        expanded: ['root', 'a'],
        draggable: true,
        onDragEnd,
        ...extra,
      }
    }

    // Drag `sourceLabel` onto a `zone` of `targetLabel` and release.
    function dragOnto(
      sourceLabel: string,
      targetLabel: string,
      zone: 'before' | 'inside' | 'after',
    ) {
      const dataTransfer = new DataTransfer()
      cy.contains('[data-slot="row"]', sourceLabel).trigger('dragstart', {
        dataTransfer,
      })
      cy.contains('[data-slot="row"]', targetLabel).then(($el) => {
        const rect = $el[0].getBoundingClientRect()
        const clientY =
          zone === 'before'
            ? rect.top + 1
            : zone === 'after'
              ? rect.bottom - 1
              : rect.top + rect.height / 2
        cy.wrap($el).trigger('dragover', { dataTransfer, clientY })
        cy.wrap($el).trigger('drop', { dataTransfer })
      })
      cy.contains('[data-slot="row"]', sourceLabel).trigger('dragend', {
        dataTransfer,
      })
    }

    it('emits drag-end with DropInfo on a valid reparent', () => {
      const onDragEnd = cy.stub().as('dragEnd')
      cy.mount(Tree, { props: dndProps(onDragEnd) })
      const dataTransfer = new DataTransfer()
      cy.contains('[data-slot="row"]', 'Node B').trigger('dragstart', {
        dataTransfer,
      })
      cy.contains('[data-slot="row"]', 'Node A').then(($row) => {
        const rect = $row[0].getBoundingClientRect()
        cy.wrap($row)
          .trigger('dragover', {
            dataTransfer,
            clientY: rect.top + rect.height / 2,
          })
          .should('have.css', 'outline-style', 'solid')
          .and('have.css', 'outline-width', '2px')
          .trigger('drop', { dataTransfer })
      })
      cy.contains('[data-slot="row"]', 'Node B').trigger('dragend', {
        dataTransfer,
      })
      cy.get('@dragEnd').should('have.been.calledOnce')
      cy.get('@dragEnd').then((stub: any) => {
        const info: DropInfo = stub.firstCall.args[0]
        expect(info.node.id).to.eq('b')
        expect(info.to).to.eq('a')
        expect(info.position).to.eq('inside')
      })
    })

    it('emits drag-end with null when dropping into a descendant', () => {
      const onDragEnd = cy.stub().as('dragEnd')
      cy.mount(Tree, { props: dndProps(onDragEnd) })
      dragOnto('Node A', 'Node A-1', 'inside')
      cy.get('@dragEnd').should('have.been.calledOnceWith', null)
    })

    it('respects the move predicate', () => {
      const onDragEnd = cy.stub().as('dragEnd')
      cy.mount(Tree, {
        props: dndProps(onDragEnd, { move: () => false }),
      })
      dragOnto('Node B', 'Node A', 'inside')
      cy.get('@dragEnd').should('have.been.calledOnceWith', null)
    })

    it('reports the final post-removal index when reordering down', () => {
      const onDragEnd = cy.stub().as('dragEnd')
      cy.mount(Tree, { props: dndProps(onDragEnd) })
      // Drag Node A (index 0) to AFTER Node B (index 1) within the same parent.
      dragOnto('Node A', 'Node B', 'after')
      cy.get('@dragEnd').then((stub: any) => {
        const info: DropInfo = stub.firstCall.args[0]
        expect(info.node.id).to.eq('a')
        expect(info.position).to.eq('after')
        expect(info.oldIndex).to.eq(0)
        // Source was before the target, so the final index is 1, not 2.
        expect(info.newIndex).to.eq(1)
      })
    })
  })
})
