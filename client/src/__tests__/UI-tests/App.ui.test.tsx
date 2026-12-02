import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { renderWithProviders } from '../../util/test-utils';

// These tests call the real Ultimate API at FIGHTER_API_URL, so it must be running.

function renderApp() {
  const user = userEvent.setup();
  renderWithProviders(<App />);
  return user;
}

beforeEach(() => window.history.pushState({}, '', '/'));

describe("Testing App.tsx UI/UX", () => {

  describe("Testing Home page", () => {

    it("Renders Home on page after loading", async () => {
      renderApp();
      // Cards aren't rendered until the fighter fetch returns
      await screen.findByText(/Bayonetta/i, {}, { timeout: 3000 });
      expect(screen.getByText(/Inkling/i)).toBeInTheDocument();
      expect(screen.getByTestId(/^joker-heart$/i)).toBeInTheDocument();
    });
  });

  describe("testing navbar links", () => {

    it("Renders signIn component when Login link is clicked", async () => {
      const user = renderApp();
      const loginNav = screen.getByRole('link', { name: /^login$/i });
      expect(loginNav).toHaveAttribute('href', '/registration/sign-in');
      await user.click(loginNav);
      expect(await screen.findByTestId(/^sign-in-form$/i)).toBeInTheDocument();
    });

    it("Renders Home component when Home nav is clicked", async () => {
      const user = renderApp();
      const homeNav = screen.getByRole('link', { name: /^home$/i });
      expect(homeNav).toHaveAttribute('href', '/');
      await user.click(homeNav);
      expect(await screen.findByTestId(/^joker$/i)).toBeInTheDocument();
    });

    it("Renders Favorites component when Favorites nav is clicked", async () => {
      const user = renderApp();
      const favoritesNav = screen.getByRole('link', { name: /^favorites$/i });
      expect(favoritesNav).toHaveAttribute('href', '/favorites');
      await user.click(favoritesNav);
      expect(await screen.findByText(/^Favorites Are Empty/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^add some!$/i })).toBeInTheDocument();
    });

    it("Renders signIn component when Login icon is clicked", async () => {
      const user = renderApp();
      await user.click(screen.getByTestId(/^profile-icon$/i));
      expect(await screen.findByTestId(/^sign-in-form$/i)).toBeInTheDocument();
    });

    it("Renders Home when Smashmate title is clicked", async () => {
      const user = renderApp();
      const homeNav = screen.getByRole('link', { name: /^smashmate$/i });
      expect(homeNav).toHaveAttribute('href', '/');
      await user.click(homeNav);
      expect(await screen.findByTestId(/^joker$/i)).toBeInTheDocument();
    });
  });

  describe("Testing favoriting/unfavoriting fighters", () => {

    it("Favorites a fighter and they appear on Favorites page", async () => {
      const user = renderApp();
      await user.click(await screen.findByTestId(/^pyra-heart$/i));
      await user.click(screen.getByRole('link', { name: /^favorites$/i }));
      expect(await screen.findByTestId(/^pyra$/i)).toBeInTheDocument();
    });

    it("unfavorites a fighter and they disappear from the Favorites page", async () => {
      const user = renderApp();
      await user.click(await screen.findByTestId(/^pyra-heart$/i));
      await user.click(screen.getByRole('link', { name: /^favorites$/i }));
      const heart = await screen.findByTestId(/^pyra-heart$/i);
      await user.click(heart);
      expect(heart).not.toBeInTheDocument();
    });
  });

  describe("Testing navigation to FighterDetails component", () => {

    it("renders FighterDetails component when a fighter's card is clicked", async () => {
      const user = renderApp();
      await user.click(await screen.findByTestId(/^bayonetta$/i));
      expect(await screen.findByTestId(/^moves-table$/)).toBeInTheDocument();
    });

    it("renders FighterDetails component when 'enter' is pressed on a focused card", async () => {
      const user = renderApp();
      const bayonetta = await screen.findByTestId(/^bayonetta$/i);
      bayonetta.focus();
      await user.keyboard('abc');
      expect(bayonetta).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(await screen.findByTestId(/^moves-table$/)).toBeInTheDocument();
    });
  });
});
