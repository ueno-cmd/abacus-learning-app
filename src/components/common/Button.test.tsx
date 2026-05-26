import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Button } from './Button';

describe('Button', () => {
  it('クリックで onClick が呼ばれる', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>テスト</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disabled のときクリックしても onClick が呼ばれない', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>テスト</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('type="button" が設定される', () => {
    render(<Button onClick={() => {}}>テスト</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('children が表示される', () => {
    render(<Button onClick={() => {}}>ボタンテキスト</Button>);
    expect(screen.getByText('ボタンテキスト')).toBeInTheDocument();
  });
});
