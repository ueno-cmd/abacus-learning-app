import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Bead } from './Bead';

const defaultProps = {
  isActive: false,
  isHighlighted: false,
  onClick: vi.fn(),
  type: 'earth' as const,
  label: '一の位 地珠1番目',
};

describe('Bead', () => {
  beforeEach(() => {
    defaultProps.onClick = vi.fn();
  });

  it('クリックで onClick が呼ばれる', () => {
    render(<Bead {...defaultProps} />);
    fireEvent.click(screen.getByRole('button'));
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('Enter キーで onClick が呼ばれる', () => {
    render(<Bead {...defaultProps} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('Space キーで onClick が呼ばれる', () => {
    render(<Bead {...defaultProps} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('aria-label が正しく設定される', () => {
    render(<Bead {...defaultProps} label="万の位 天珠" />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', '万の位 天珠');
  });

  it('isActive=true のとき aria-pressed が true になる', () => {
    render(<Bead {...defaultProps} isActive={true} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('isActive=false のとき aria-pressed が false になる', () => {
    render(<Bead {...defaultProps} isActive={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('tabIndex={0} が設定される', () => {
    render(<Bead {...defaultProps} />);
    expect(screen.getByRole('button')).toHaveAttribute('tabindex', '0');
  });
});
