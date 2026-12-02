import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SiteNavbar from '../../../../components/navbar/SiteNavbar';
import { renderWithProviders } from '../../../../util/test-utils';
import { testUser } from '../../../../util/test-fixtures';

describe('Testing SiteNavbar UI/UX', () => {
  it('renders the guest menu', () => {
    renderWithProviders(<SiteNavbar />);
    expect(screen.getByText(/guest/i)).toBeInTheDocument();
    expect(screen.getByText(/home/i)).toBeInTheDocument();
    expect(screen.getByText(/favorites/i)).toBeInTheDocument();
    expect(screen.getByText(/login/i)).toBeInTheDocument();
    expect(screen.getByTestId(/profile-icon/)).toHaveAttribute('title', 'Click to login');
  });

  describe('when logged in', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('shows the username and logs out', async () => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      const { store } = renderWithProviders(<SiteNavbar />, {
        preloadedState: { currentUser: { user: testUser } },
      });
      expect(screen.getByText(testUser.account.username)).toBeInTheDocument();
      expect(screen.getByTestId(/profile-icon/)).toHaveAttribute('title', 'You are logged in');

      await user.click(screen.getByRole('link', { name: /logout/i }));
      // closeOffcanvas un-focuses the menu toggle after a delay
      act(() => jest.runOnlyPendingTimers());

      expect(store.getState().currentUser.user).toBeNull();
      expect(screen.getByText(/guest/i)).toBeInTheDocument();
    });
  });
});
