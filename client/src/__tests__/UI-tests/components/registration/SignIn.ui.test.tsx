import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import User from '../../../../features/account/User';
import { renderWithProviders } from '../../../../util/test-utils';
import { testUser } from '../../../../util/test-fixtures';

const SIGN_IN_PATH = '/registration/sign-in';

function renderSignIn() {
  const user = userEvent.setup();
  const { store } = renderWithProviders(<User />);
  async function submit(email: string, password: string) {
    await user.type(screen.getByLabelText('Email'), email);
    await user.type(screen.getByLabelText('Password'), password);
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
  }
  return { user, store, submit };
}

beforeEach(() => window.history.pushState({}, '', SIGN_IN_PATH));
afterEach(() => jest.restoreAllMocks());

describe('SignIn', () => {
  it('signs the user in and goes to the home page', async () => {
    const post = jest.spyOn(axios, 'post').mockResolvedValue({ status: 200, data: testUser });
    const { store, submit } = renderSignIn();

    await submit('test@example.com', 'password123');

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(post).toHaveBeenCalledWith(
      '/api/auth/sign-in',
      { email: 'test@example.com', password: 'password123' },
      expect.any(Object),
    );
    expect(store.getState().currentUser.user).toEqual(testUser);
  });

  it.each([
    ['Email', 'Invalid email'],
    ['Password', 'Invalid password'],
  ])('flags the %s field when the server responds "%s"', async (label, error) => {
    jest.spyOn(axios, 'post').mockResolvedValue({ status: 400, data: { error } });
    const { store, submit } = renderSignIn();

    await submit('test@example.com', 'password123');

    const field = screen.getByLabelText(label) as HTMLInputElement;
    await waitFor(() => expect(field.validationMessage).toBe(error));
    expect(window.location.pathname).toBe(SIGN_IN_PATH);
    expect(store.getState().currentUser.user).toBeNull();
  });

  it('signs in to the demo account', async () => {
    const post = jest.spyOn(axios, 'post').mockResolvedValue({ status: 200, data: testUser });
    const { user, store } = renderSignIn();

    await user.click(screen.getByText('Demo'));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(post).toHaveBeenCalledWith(
      '/api/auth/demo-sign-in',
      { username: 'Demo', email: 'demoaccount@gmail.com' },
      expect.any(Object),
    );
    expect(store.getState().currentUser.user).toEqual(testUser);
  });
});
