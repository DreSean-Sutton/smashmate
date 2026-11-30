import App from '../../App';
import React from 'react';
import { screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { renderWithProviders } from '../../util/test-utils';

// Simulate the fighter API being down or returning an error
jest.mock('../../lib/fetch-fighters', () => ({
  __esModule: true,
  default: jest.fn(async () => ({ error: 'An error has occurred' })),
}));

describe('App when fetching fighters fails', () => {
  it('renders without crashing and logs the error', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(<App />);

    expect(await screen.findByTestId(/search-icon/i)).toBeInTheDocument();
    expect(screen.getByText('SmashMate')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith('Fetching fighters failed: ', 'An error has occurred');

    consoleError.mockRestore();
  });
});
