import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Abacus } from './Abacus';
import { createInitialAbacusState } from '../../utils/abacusCalculator';

describe('Abacus', () => {
  it('初期状態で値が 0 と表示される', () => {
    render(<Abacus />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('animationStep を渡すとスナップショットが適用される', () => {
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true; // 一の位の五珠ON → 値5
    render(<Abacus animationStep={snapshot} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('animationStep が null のとき値が 0 にリセットされる', () => {
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true;
    const { rerender } = render(<Abacus animationStep={snapshot} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    rerender(<Abacus animationStep={null} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('onChange が値変化時に呼ばれる', () => {
    const handleChange = vi.fn();
    render(<Abacus onChange={handleChange} />);
    // 初期レンダリングで onChange(0) が呼ばれる
    expect(handleChange).toHaveBeenCalledWith(0);
  });

  it('リセットボタンをクリックすると値が 0 に戻る', () => {
    const snapshot = createInitialAbacusState();
    snapshot[0].heavenBead.isActive = true;
    render(<Abacus animationStep={snapshot} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    fireEvent.click(screen.getByText('リセット'));
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
