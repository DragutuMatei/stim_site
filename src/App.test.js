import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the board section', () => {
  render(<App />);
  expect(screen.getByText(/Consiliul Director/i)).toBeInTheDocument();
});
