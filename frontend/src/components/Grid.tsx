import { useMemo } from 'react';
import type { Block as BlockType, CurrentUser } from '../types';
import { Tile } from './Tile';
import './Grid.css';

interface Props {
  blocks: BlockType[];
  currentUser: CurrentUser;
  flashBlockId: number | null;
  cooldownRemaining: number;
  onClaim: (blockId: number) => void;
}

const GRID_SIZE = 30;

export function Grid({ blocks, currentUser, flashBlockId, cooldownRemaining, onClaim }: Props) {
  const blockMap = useMemo(() => {
    const map = new Map<number, BlockType>();
    blocks.forEach((b) => map.set(b.id, b));
    return map;
  }, [blocks]);

  const cooldownActive = cooldownRemaining > 0;
  const cooldownPct = (cooldownRemaining / 3000) * 100;

  return (
    <div className="grid-wrapper">
      {cooldownActive && (
        <div className="cooldown-bar-container">
          <div
            className="cooldown-bar"
            style={{ width: `${cooldownPct}%` }}
          />
          <span className="cooldown-label">
            ⏳ {(cooldownRemaining / 1000).toFixed(1)}s cooldown
          </span>
        </div>
      )}
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 28px)` }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
          const block = blockMap.get(i);
          if (!block) return <div key={i} className="tile placeholder" />;
          return (
            <Tile
              key={block.id}
              block={block}
              currentUser={currentUser}
              isFlashing={flashBlockId === block.id}
              onClaim={onClaim}
              cooldownActive={cooldownActive}
            />
          );
        })}
      </div>
    </div>
  );
}
