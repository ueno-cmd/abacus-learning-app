import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Column } from './Column';
import type { ColumnState } from '../../types/abacus';

function makeColumnState(overrides?: Partial<ColumnState>): ColumnState {
  return {
    heavenBead: { isActive: false },
    earthBeads: [
      { isActive: false },
      { isActive: false },
      { isActive: false },
      { isActive: false },
    ],
    ...overrides,
  };
}

describe('Column', () => {
  it('天珠をクリックすると onToggleHeavenBead が呼ばれる', () => {
    const handleHeavenToggle = vi.fn();
    render(
      <Column
        columnState={makeColumnState()}
        columnIndex={0}
        targetSnapshot={null}
        onToggleHeavenBead={handleHeavenToggle}
        onToggleEarthBead={vi.fn()}
      />
    );
    fireEvent.click(screen.getByLabelText('一の位 天珠'));
    expect(handleHeavenToggle).toHaveBeenCalledWith(0);
  });

  it('地珠1番目をクリックすると onToggleEarthBead が (0, 0) で呼ばれる', () => {
    const handleEarthToggle = vi.fn();
    render(
      <Column
        columnState={makeColumnState()}
        columnIndex={0}
        targetSnapshot={null}
        onToggleHeavenBead={vi.fn()}
        onToggleEarthBead={handleEarthToggle}
      />
    );
    fireEvent.click(screen.getByLabelText('一の位 地珠1番目'));
    expect(handleEarthToggle).toHaveBeenCalledWith(0, 0);
  });

  it('十の位のラベルが正しく生成される', () => {
    render(
      <Column
        columnState={makeColumnState()}
        columnIndex={1}
        targetSnapshot={null}
        onToggleHeavenBead={vi.fn()}
        onToggleEarthBead={vi.fn()}
      />
    );
    expect(screen.getByLabelText('十の位 天珠')).toBeInTheDocument();
    expect(screen.getByLabelText('十の位 地珠1番目')).toBeInTheDocument();
  });
});
