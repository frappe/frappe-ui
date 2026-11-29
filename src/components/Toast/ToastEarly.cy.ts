import { toast } from '../../index'
import FrappeUIProvider from '../FrappeUIProvider/FrappeUIProvider.vue'

// Own spec file: the replay runs once per page, and Toast.cy.ts mounts a
// provider in every test. Regression test for frappe/frappe-ui#963.
describe('Toast fired before the app mounts', () => {
  it('shows once the provider mounts, with its type and action', () => {
    const onClick = cy.stub().as('undo')
    toast.success('Saved early', { action: { label: 'Undo', onClick } })

    cy.mount(FrappeUIProvider)
    cy.contains('[data-sonner-toast]', 'Saved early')
      .should('have.attr', 'data-type', 'success')
      .find('[data-button]')
      .should('have.text', 'Undo')
      .click()
    cy.get('@undo').should('have.been.calledOnce')
  })
})
