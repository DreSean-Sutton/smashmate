import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { renderWithProviders } from '../../util/test-utils';

// These tests call the real Ultimate API at FIGHTER_API_URL, so it must be running.

async function openSearchbar() {
  const user = userEvent.setup();
  renderWithProviders(<App />);
  await user.click(await screen.findByTestId(/search-icon/i));
  const searchbar = screen.getByTestId(/searchbar/i);
  const input = screen.getByRole('textbox', { name: /search for a fighter/i });
  return { user, searchbar, input };
}

beforeEach(() => window.history.pushState({}, '', '/'));

describe("searchbar", () => {

  it("opens focused and closes when the overlay is clicked", async () => {
    const { user, searchbar, input } = await openSearchbar();
    const overlay = screen.getByTestId(/overlay/i);
    expect(input).toHaveFocus();
    expect(screen.queryByTestId(/search-icon/i)).not.toBeInTheDocument();

    await user.click(overlay);
    expect(searchbar).not.toBeInTheDocument();
    expect(overlay).not.toBeInTheDocument();
    expect(screen.getByTestId(/search-icon/i)).toBeInTheDocument();
  });

  it("closes the searchbar when 'enter' is pressed", async () => {
    const { user, searchbar, input } = await openSearchbar();
    await user.type(input, '{Enter}');
    expect(searchbar).not.toBeInTheDocument();
    expect(screen.queryByTestId(/overlay/i)).not.toBeInTheDocument();
  });

  it("maintains the last input when searchbar is reopened", async () => {
    const { user, input } = await openSearchbar();
    expect(input).toHaveValue('');
    await user.type(input, 'ba{Enter}');
    await user.click(screen.getByTestId(/search-icon/i));
    expect(screen.getByRole('textbox', { name: /search for a fighter/i })).toHaveValue('ba');
  });

  it("correctly filters character cards from user input", async () => {
    const { user, input } = await openSearchbar();
    await user.type(input, 'ba');
    const cardColumn = (fighter: string) => screen.getByTestId(fighter).closest('.card-column');
    // Filtered cards stay in the DOM and are hidden with Bootstrap's d-none class
    expect(cardColumn('banjo')).not.toHaveClass('d-none');
    expect(cardColumn('bayonetta')).not.toHaveClass('d-none');
    expect(cardColumn('bowser')).toHaveClass('d-none');

    await user.type(input, '{Backspace}');
    expect(input).toHaveValue('b');
    expect(cardColumn('bowser')).not.toHaveClass('d-none');
  });
});
