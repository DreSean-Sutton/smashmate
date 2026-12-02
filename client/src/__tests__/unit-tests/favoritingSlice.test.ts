import reducer, { addFavorites, deleteFavorites, setFavorites } from '../../features/favorites/favoritingSlice';
import { testFighters } from '../../util/test-fixtures';

const [banjo, bayonetta, bowser] = testFighters;
const initialState = reducer(undefined, { type: 'init' });

describe('favoritingSlice', () => {
  it('starts with no favorites', () => {
    expect(initialState.favoriteFighters).toEqual({ length: 0, fighterData: {} });
  });

  it('adds favorites in alphabetical order', () => {
    let state = reducer(initialState, addFavorites(bowser));
    state = reducer(state, addFavorites(banjo));
    expect(Object.keys(state.favoriteFighters.fighterData)).toEqual(['banjo', 'bowser']);
    expect(state.favoriteFighters.length).toBe(2);
  });

  it('deletes one favorite and keeps the rest', () => {
    const state = reducer(
      reducer(initialState, setFavorites({ length: 2, fighterData: { banjo, bayonetta } })),
      deleteFavorites(banjo),
    );
    expect(state.favoriteFighters).toEqual({ length: 1, fighterData: { bayonetta } });
  });

  it('empties the list when the last favorite is deleted', () => {
    const state = reducer(reducer(initialState, addFavorites(banjo)), deleteFavorites(banjo));
    expect(state.favoriteFighters).toEqual({ length: 0, fighterData: {} });
  });
});
