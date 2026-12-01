import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useParams } from 'react-router-dom';
import FighterDetails from '../../../pages/FighterDetails';
import { renderWithProviders } from '../../../util/test-utils';
import { testFighterArray } from '../../../util/test-fixtures';

// useParams is mocked globally in jest-setup.ts. Data tables call the real Ultimate API.
const mockParams = (params: { fighter: string, currentDataType: string }) =>
  (useParams as jest.Mock).mockReturnValue(params);

function renderFighterDetails(options = {}) {
  const user = userEvent.setup();
  renderWithProviders(<FighterDetails />, options);
  return user;
}

beforeEach(() => mockParams({ fighter: 'bayonetta', currentDataType: 'moves' }));
afterAll(() => mockParams({ fighter: 'bayonetta', currentDataType: 'moves' }));

describe("FighterDetails arrows", () => {
  const preloadedState = { fighterArray: { fighters: testFighterArray } };

  it.each([
    ['left', 'bayonetta', 'banjo'],
    ['right', 'bayonetta', 'bowser'],
    ['left', 'banjo', 'bowser'], // wraps from the first fighter to the last
    ['right', 'bowser', 'banjo'], // wraps from the last fighter to the first
  ])("the %s arrow on %s goes to %s", async (direction, fighter, expected) => {
    mockParams({ fighter, currentDataType: 'moves' });
    const user = renderFighterDetails({ preloadedState });

    expect(screen.getByText(testFighterArray.fighterData[fighter].displayName)).toBeInTheDocument();
    await user.click(screen.getByTestId(`${direction}-arrow`));
    expect(window.location.pathname).toBe(`/character-details/${expected}/moves`);
  });
});

describe("Walking through Bayonetta's data", () => {

  it("opens the DataModal component when the data navbar is clicked", async () => {
    const user = renderFighterDetails();
    await user.click(screen.getByTestId(/data-navbar/));
    const dataModal = await screen.findByTestId(/data-modal/);
    for (const name of [/moves/i, /throws/i, /movements/i, /stats/i]) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
    await user.click(screen.getByRole('button', { name: /moves/i }));
    expect(dataModal).not.toBeInTheDocument();
  });

  it("closes the DataModal component when the outside of the modal is clicked", async () => {
    const user = renderFighterDetails();
    await user.click(screen.getByTestId(/data-navbar/));
    const dataModal = await screen.findByTestId(/data-modal/);
    await user.click(document.querySelector('.modal-backdrop')!);
    expect(dataModal).not.toBeInTheDocument();
  });

  it("renders Bayonetta's Moves data", async () => {
    renderFighterDetails();
    expect(await screen.findByTestId(/^moves-table$/, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it.each(['throws', 'movements', 'stats'])(
    "renders Bayonetta's %s data when its DataModal button is clicked",
    async (dataType) => {
      const user = renderFighterDetails();
      const movesTable = await screen.findByTestId(/^moves-table$/, {}, { timeout: 3000 });
      await user.click(screen.getByTestId(/data-navbar/));
      const dataModal = await screen.findByTestId(/data-modal/);
      mockParams({ fighter: 'bayonetta', currentDataType: dataType });
      await user.click(screen.getByRole('button', { name: new RegExp(dataType, 'i') }));
      expect(dataModal).not.toBeInTheDocument();
      expect(movesTable).not.toBeInTheDocument();
      expect(await screen.findByTestId(`${dataType}-table`)).toBeInTheDocument();
    },
  );
});
