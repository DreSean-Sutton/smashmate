import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import User from '../../../../features/account/User';
import { renderWithProviders } from '../../../../util/test-utils';

const CREATE_ACCOUNT_PATH = '/registration/create-account';

function renderCreateAccount() {
  const user = userEvent.setup();
  renderWithProviders(<User />);
  async function submit({ password = 'password123', confirmPassword = password }: { password?: string; confirmPassword?: string } = {}) {
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), password);
    await user.type(screen.getByLabelText('Confirm Password'), confirmPassword);
    await user.click(screen.getByRole('button', { name: 'Create' }));
  }
  return { submit };
}

function field(label: string) {
  return screen.getByLabelText(label) as HTMLInputElement;
}

beforeEach(() => window.history.pushState({}, '', CREATE_ACCOUNT_PATH));
afterEach(() => jest.restoreAllMocks());

describe('CreateAccount', () => {
  it('shows the create account form', () => {
    renderCreateAccount();
    expect(screen.getByText('Create an Account')).toBeInTheDocument();
  });

  it('creates the account and goes to the sign in page', async () => {
    const post = jest.spyOn(axios, 'post').mockResolvedValue({
      status: 201,
      data: { username: 'testuser', email: 'test@example.com' },
    });
    const { submit } = renderCreateAccount();

    await submit();

    await waitFor(() => expect(window.location.pathname).toBe('/registration/sign-in'));
    expect(post).toHaveBeenCalledWith(
      '/api/auth/register',
      {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        favorites: { length: 0, fighterData: {} },
      },
      expect.any(Object),
    );
  });

  it('does not submit when the passwords differ', async () => {
    const post = jest.spyOn(axios, 'post');
    const { submit } = renderCreateAccount();

    await submit({ password: 'password123', confirmPassword: 'password456' });

    expect(field('Confirm Password').validationMessage).toBe('Passwords must be the same.');
    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    ['Username', { username: 'testuser' }, 'Username must be unique'],
    ['Email', { email: 'test@example.com' }, 'This email has already been registered'],
  ])('flags the %s field when it is already taken', async (label, data, message) => {
    jest.spyOn(axios, 'post').mockResolvedValue({ status: 400, data });
    const { submit } = renderCreateAccount();

    await submit();

    await waitFor(() => expect(field(label).validationMessage).toBe(message));
    expect(window.location.pathname).toBe(CREATE_ACCOUNT_PATH);
  });
});
