import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import App from '../../App';
import getFighters from '../../lib/fetch-fighters';
import { renderWithProviders } from '../../util/test-utils';
import { testFighters, testUser } from '../../util/test-fixtures';

jest.mock('../../lib/fetch-fighters', () => ({ __esModule: true, default: jest.fn() }));

const bayonettaFavorite = {
  length: 1,
  fighterData: { bayonetta: testFighters[1] },
};
const GET_URL = '/api/favoriting/characters/get';
const UPSERT_URL = '/api/favoriting/characters/upsert';

// Routes axios.post by URL so each test only describes the responses it cares about
function mockFavoritesApi(responses: { get?: any, upsert?: any }) {
  return jest.spyOn(axios, 'post').mockImplementation(async (url: string) => {
    const response = url === GET_URL ? responses.get : responses.upsert;
    if (response instanceof Error) throw response;
    return response ?? { status: 201, data: {} };
  });
}

beforeEach(() => {
  window.history.pushState({}, '', '/');
  (getFighters as jest.Mock).mockResolvedValue(testFighters);
});

afterEach(() => jest.restoreAllMocks());

describe('App favorites as a guest', () => {
  it('restores favorites saved in localStorage', async () => {
    localStorage.setItem('favorites', JSON.stringify(bayonettaFavorite));
    const { store } = renderWithProviders(<App />);

    await screen.findByTestId('bayonetta');
    expect(store.getState().favoriting.favoriteFighters).toEqual(bayonettaFavorite);
  });

  it('saves favorites to localStorage instead of the server', async () => {
    const post = jest.spyOn(axios, 'post');
    const user = userEvent.setup();
    renderWithProviders(<App />);

    await user.click(await screen.findByTestId('bayonetta-heart'));

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('favorites')!)).toEqual(bayonettaFavorite);
    });
    expect(post).not.toHaveBeenCalled();
  });
});

describe('App favorites when logged in', () => {
  const preloadedState = { currentUser: { user: testUser } };

  it('loads favorites from the server', async () => {
    const post = mockFavoritesApi({ get: { status: 200, data: { favorites: bayonettaFavorite } } });
    const { store } = renderWithProviders(<App />, { preloadedState });

    await waitFor(() => {
      expect(store.getState().favoriting.favoriteFighters).toEqual(bayonettaFavorite);
    });
    expect(post).toHaveBeenCalledWith(GET_URL, { email: testUser.account.email }, expect.any(Object));
  });

  it('resets favorites when the server has none saved', async () => {
    mockFavoritesApi({ get: { status: 200, data: { favorites: { length: 0 } } } });
    const { store } = renderWithProviders(<App />, {
      preloadedState: { ...preloadedState, favoriting: { favoriteFighters: bayonettaFavorite } },
    });

    await waitFor(() => {
      expect(store.getState().favoriting.favoriteFighters).toEqual({ length: 0, fighterData: {} });
    });
  });

  it('uploads favorites to the server when they change', async () => {
    const post = mockFavoritesApi({ get: { status: 200, data: { favorites: { length: 0, fighterData: {} } } } });
    const user = userEvent.setup();
    renderWithProviders(<App />, { preloadedState });

    await user.click(await screen.findByTestId('bayonetta-heart'));

    await waitFor(() => {
      expect(post).toHaveBeenCalledWith(
        UPSERT_URL,
        { email: testUser.account.email, favorites: bayonettaFavorite },
        expect.any(Object),
      );
    });
  });

  it('keeps the current favorites when the server requests fail', async () => {
    const post = mockFavoritesApi({
      get: { status: 500, data: { error: 'an unexpected error occurred' } },
      upsert: new Error('Network Error'),
    });
    const { store } = renderWithProviders(<App />, {
      preloadedState: { ...preloadedState, favoriting: { favoriteFighters: bayonettaFavorite } },
    });

    await screen.findByTestId('bayonetta');
    await waitFor(() => expect(post).toHaveBeenCalledTimes(2));
    expect(store.getState().favoriting.favoriteFighters).toEqual(bayonettaFavorite);
  });
});
